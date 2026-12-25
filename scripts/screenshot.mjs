/**
 * Visual QA helper. Captures full page screenshots after scrolling through the
 * page so scroll triggered reveals have played.
 *
 * Usage: node scripts/screenshot.mjs <path> <width> <out.png> [--full] [--height=900]
 * Requires a Chromium binary (set CHROMIUM_PATH, defaults to the Playwright cache).
 */
import { chromium } from "playwright-core";
import os from "node:os";
import path from "node:path";

const [, , route = "/", widthArg = "1440", out = "shot.png", ...flags] = process.argv;
const width = Number(widthArg);
const full = flags.includes("--full");
const heightFlag = flags.find((f) => f.startsWith("--height="));
const height = heightFlag ? Number(heightFlag.split("=")[1]) : width < 600 ? 844 : 900;
const base = process.env.BASE_URL ?? "http://localhost:3000";

const executablePath =
  process.env.CHROMIUM_PATH ??
  path.join(
    os.homedir(),
    "Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
  );

const browser = await chromium.launch({ executablePath, args: ["--single-process", "--no-zygote", "--disable-gpu", "--use-gl=swiftshader"] });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));

await page.goto(base + route, { waitUntil: "load", timeout: 90000 });
if (full) {
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += Math.floor(height * 0.6)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(250);
  }
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(800);
} else {
  await page.waitForTimeout(2200);
}
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
await page.screenshot({ path: out, fullPage: full });
console.log(JSON.stringify({ route, width, overflowX: overflow, errors }, null, 0));
await browser.close();
