// Screenshots of overlay UI on a phone: enquiry sheet (review step) and mobile menu.
import { chromium } from "playwright-core";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--single-process", "--no-zygote", "--disable-gpu"] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

await page.goto(`${base}/collections/rovere-spina`, { waitUntil: "load" });
await page.getByRole("button", { name: "Enquire", exact: true }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: ".shots/ui-sheet-details.png" });
const dialog = page.locator("dialog[open]");
await dialog.getByLabel(/Your name/).fill("Lakshmi Reddy");
await dialog.getByRole("button", { name: "Review message" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: ".shots/ui-sheet-review.png" });
await page.keyboard.press("Escape");

await page.goto(`${base}/`, { waitUntil: "load" });
await page.getByRole("button", { name: "Open menu" }).click();
await page.waitForTimeout(900);
await page.screenshot({ path: ".shots/ui-menu.png" });
await browser.close();
