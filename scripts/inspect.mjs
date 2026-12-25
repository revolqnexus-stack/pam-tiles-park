// Prints the box and overflow of an element and its ancestors. Usage: node scripts/inspect.mjs <route> <width> <selector>
import { chromium } from "playwright-core";

const [, , route, width, selector] = process.argv;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--single-process", "--no-zygote", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: Number(width), height: 800 } });
await page.goto(`http://localhost:3000${route}`, { waitUntil: "load" });
await page.waitForTimeout(1200);
const out = await page.evaluate((sel) => {
  const lines = [];
  let el = document.querySelector(sel);
  while (el && el !== document.documentElement) {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    lines.push(`${el.tagName.toLowerCase()} w=${Math.round(r.width)} display=${s.display} overflowX=${s.overflowX} minW=${s.minWidth} .${String(el.className).slice(0, 60)}`);
    el = el.parentElement;
  }
  return lines;
}, selector);
console.log(out.join("\n"));
await browser.close();
