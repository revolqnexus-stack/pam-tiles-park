// Lists the deepest elements that extend past the viewport. Usage: node scripts/find-overflow.mjs <route> <width>
import { chromium } from "playwright-core";

const [, , route = "/", width = "360"] = process.argv;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--single-process", "--no-zygote", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: Number(width), height: 800 } });
await page.goto(`http://localhost:3000${route}`, { waitUntil: "load" });
await page.waitForTimeout(1500);
const found = await page.evaluate(() => {
  const vw = window.innerWidth;
  return [...document.querySelectorAll("body *")]
    .filter((el) => el.getBoundingClientRect().right > vw + 1 && ![...el.children].some((c) => c.getBoundingClientRect().right > vw + 1))
    .slice(0, 8)
    .map((el) => {
      const r = el.getBoundingClientRect();
      return `${el.tagName.toLowerCase()} w=${Math.round(r.width)} right=${Math.round(r.right)} "${(el.textContent || "").trim().slice(0, 30)}" .${String(el.className).slice(0, 80)}`;
    });
});
console.log(found.join("\n"));
await browser.close();
