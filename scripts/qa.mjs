/**
 * Responsive QA sweep: every route at every target width.
 * Reports horizontal overflow, clipped button text, images without alt,
 * console errors and failed requests to the site itself; saves full page shots.
 *
 * Usage: CHROMIUM_PATH=... node scripts/qa.mjs [outDir]
 */
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const out = process.argv[2] ?? ".shots/qa";
mkdirSync(out, { recursive: true });

const routes = [
  "/",
  "/collections",
  "/collections/statuario-bianco",
  "/inspiration",
  "/showroom",
  "/about",
  "/my-space",
  "/tile-calculator",
  "/wishlist",
  "/admin",
  "/admin/products",
  "/privacy",
  "/does-not-exist",
];
const widths = (process.env.WIDTHS ?? "360,390,430,768,1024,1440").split(",").map(Number);

const report = [];
const launch = () =>
  chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--single-process", "--no-zygote", "--disable-gpu"] });

for (const width of widths) {
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width, height: width < 600 ? 800 : 900 } });
  for (const route of routes) {
    const errors = [];
    const onError = (e) => errors.push(e.message.slice(0, 160));
    const onConsole = (m) => m.type() === "error" && !/maps|google|gstatic/i.test(m.text()) && errors.push(m.text().slice(0, 160));
    const onFail = (r) => r.url().startsWith(base) && errors.push(`request failed: ${r.url()}`);
    page.on("pageerror", onError);
    page.on("console", onConsole);
    page.on("requestfailed", onFail);
    try {
      await page.goto(base + route, { waitUntil: "load", timeout: 60000 });
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 500) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y);
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(900);
      const checks = await page.evaluate(() => {
        const overflowX = document.documentElement.scrollWidth - window.innerWidth;
        const clipped = [...document.querySelectorAll("a, button")]
          .filter((el) => {
            const s = getComputedStyle(el);
            return el.offsetParent && el.scrollWidth > el.clientWidth + 1 && s.overflow !== "visible" && !el.closest(".scrollbar-none");
          })
          .map((el) => el.textContent.trim().slice(0, 40));
        const wide = [...document.querySelectorAll("body *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.right > window.innerWidth + 1 && !el.closest("[aria-hidden], .overflow-hidden, .overflow-x-auto, .scrollbar-none, dialog");
          })
          .slice(0, 3)
          .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 50)}`);
        const noAlt = [...document.querySelectorAll("img:not([alt])")].length;
        const smallTargets = [...document.querySelectorAll("main a, main button, header a, header button")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return el.offsetParent && r.width > 0 && r.height < 24 && !el.closest("p, dd, address, li.inline, nav[aria-label='Breadcrumb']");
          })
          .map((el) => el.textContent.trim().slice(0, 30)).slice(0, 5);
        return { overflowX, clipped, wide, noAlt, smallTargets, title: document.title };
      });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      const name = `${width}${route.replace(/[/?=&]/g, "_") || "_home"}.png`;
      await page.screenshot({ path: `${out}/${name}`, fullPage: true });
      report.push({ width, route, ...checks, errors });
    } catch (e) {
      report.push({ width, route, fatal: e.message.slice(0, 200) });
    }
    page.off("pageerror", onError);
    page.off("console", onConsole);
    page.off("requestfailed", onFail);
  }
  await browser.close();
}

for (const r of report) {
  const issues = [];
  if (r.fatal) issues.push(`FATAL ${r.fatal}`);
  if (r.overflowX > 0) issues.push(`overflowX=${r.overflowX} ${JSON.stringify(r.wide)}`);
  if (r.clipped?.length) issues.push(`clipped=${JSON.stringify(r.clipped)}`);
  if (r.noAlt) issues.push(`imgNoAlt=${r.noAlt}`);
  if (r.smallTargets?.length) issues.push(`small=${JSON.stringify(r.smallTargets)}`);
  if (r.errors?.length) issues.push(`errors=${JSON.stringify(r.errors)}`);
  console.log(`${String(r.width).padStart(4)} ${r.route.padEnd(32)} ${issues.length ? issues.join(" | ") : "ok"}`);
}
