// Evaluates a JS expression on a route. Usage: node scripts/eval.mjs <route> <width> "<expression>"
import { chromium } from "playwright-core";

const [, , route, width, expr] = process.argv;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--single-process", "--no-zygote", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: Number(width), height: 800 } });
await page.goto(`http://localhost:3000${route}`, { waitUntil: "load" });
await page.waitForTimeout(1200);
console.log(JSON.stringify(await page.evaluate(expr), null, 1));
await browser.close();
