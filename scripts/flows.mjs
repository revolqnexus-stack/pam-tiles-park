/**
 * End to end checks of the key interactive flows against a running server.
 * Usage: CHROMIUM_PATH=... node scripts/flows.mjs
 */
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--single-process", "--no-zygote", "--disable-gpu"] });
const results = [];
const step = async (name, fn) => {
  try {
    await fn();
    results.push(`✔ ${name}`);
  } catch (e) {
    results.push(`✖ ${name}: ${e.message.split("\n")[0].slice(0, 220)}`);
  }
};

const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

// Product enquiry → WhatsApp URL carries the product
await step("product enquiry builds an encoded WhatsApp link", async () => {
  await page.goto(`${base}/collections/calacatta-oro`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Enquire", exact: true }).click();
  const dialog = page.locator("dialog[open]");
  await dialog.waitFor();
  await dialog.getByRole("button", { name: "Review message" }).click();
  await dialog.getByText("Please enter your name.").waitFor();
  await dialog.getByLabel(/Your name/).fill("Lakshmi Reddy");
  await dialog.getByLabel(/Mobile number/).fill("12345");
  await dialog.getByRole("button", { name: "Review message" }).click();
  await dialog.getByText(/10 digit mobile number/).waitFor();
  await dialog.getByLabel(/Mobile number/).fill("98480 22338");
  await dialog.getByRole("button", { name: "Review message" }).click();
  const href = await dialog.getByRole("link", { name: /Open WhatsApp/ }).getAttribute("href");
  const text = new URL(href).searchParams.get("text");
  assert.ok(href.startsWith("https://wa.me/919858089089?text="), href);
  assert.match(text, /Product: Calacatta Oro/);
  assert.match(text, /Category: Marble look/);
  assert.match(text, /Finish: Glossy/);
  assert.match(text, /Name: Lakshmi Reddy/);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" }).catch(() => {});
});

// Floating action → choose type → visit
await step("floating enquiry offers all enquiry types and builds a visit message", async () => {
  await page.goto(`${base}/`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Enquire on WhatsApp" }).click();
  const dialog = page.locator("dialog[open]");
  for (const label of ["General enquiry", "Showroom visit", "Bulk or commercial", "Product enquiry", "Tile quantity quotation"]) {
    await dialog.getByText(label, { exact: true }).waitFor();
  }
  await dialog.getByText("Showroom visit", { exact: true }).click();
  await dialog.getByLabel(/Your name/).fill("Ravi");
  await dialog.getByLabel("When would you like to visit?").selectOption("This weekend");
  await dialog.getByRole("button", { name: "Review message" }).click();
  const text = new URL(await dialog.getByRole("link", { name: /Open WhatsApp/ }).getAttribute("href")).searchParams.get("text");
  assert.match(text, /visit the showroom/);
  assert.match(text, /Preferred day: This weekend/);
  await page.keyboard.press("Escape");
});

// Catalogue search, filters, URL sync and empty state
await step("catalogue search and filters", async () => {
  await page.goto(`${base}/collections`, { waitUntil: "load" });
  const count = page.locator("[aria-live=polite]").first();
  await count.getByText("17 surfaces").waitFor();
  await page.getByPlaceholder(/Search by name/).fill("marble");
  await count.getByText(/^5 surfaces$/).waitFor();
  await page.waitForTimeout(400);
  assert.match(page.url(), /q=marble/);
  await page.getByPlaceholder(/Search by name/).fill("zzzz");
  await page.getByText("No surfaces match those filters.").waitFor();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await count.getByText("17 surfaces").waitFor();
  await page.goto(`${base}/collections?category=wood-look&finish=matte`, { waitUntil: "load" });
  await count.getByText(/^2 surfaces$/).waitFor();
  await page.getByLabel("Sort by").selectOption("name-desc");
  const first = await page.locator("article h3").first().textContent();
  assert.equal(first.trim(), "Rovere Spina");
});

// Wishlist persists and feeds a multi product enquiry
await step("wishlist saves, persists and enquires", async () => {
  await page.goto(`${base}/collections`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Save Statuario Bianco" }).click();
  await page.getByRole("button", { name: "Save Pietra Grafite" }).click();
  await page.goto(`${base}/wishlist`, { waitUntil: "load" });
  await page.getByText("2 saved surfaces").waitFor();
  await page.getByRole("button", { name: "Enquire about these" }).click();
  const dialog = page.locator("dialog[open]");
  await dialog.getByRole("button", { name: "Skip details" }).click();
  const text = new URL(await dialog.getByRole("link", { name: /Open WhatsApp/ }).getAttribute("href")).searchParams.get("text");
  assert.match(text, /1\. Statuario Bianco/);
  assert.match(text, /2\. Pietra Grafite/);
  await page.keyboard.press("Escape");
});

// Calculator arithmetic and quote
await step("calculator: 12 × 10 ft, 1200 × 600 mm, 10% = 18 tiles", async () => {
  await page.goto(`${base}/tile-calculator`, { waitUntil: "load" });
  await page.getByText("tiles, including 10% wastage").waitFor();
  assert.equal((await page.locator("aside .text-8xl").textContent()).trim(), "18");
  // 4 m × 3 m with 600 × 600 mm, 10% → 37
  const fields = page.locator("form input[inputmode=decimal]");
  await fields.nth(0).fill("4");
  await fields.nth(1).fill("3");
  await page.locator("form select").nth(0).selectOption("m");
  await page.getByRole("button", { name: "600 × 600 mm" }).click();
  assert.equal((await page.locator("aside .text-8xl").textContent()).trim(), "37");
  await fields.nth(0).fill("0");
  await page.getByText("Room length must be a number greater than zero.").waitFor();
  await fields.nth(0).fill("4");
  await page.getByRole("button", { name: /Request a quotation/ }).click();
  const dialog = page.locator("dialog[open]");
  await dialog.getByRole("button", { name: "Skip details" }).click();
  const text = new URL(await dialog.getByRole("link", { name: /Open WhatsApp/ }).getAttribute("href")).searchParams.get("text");
  assert.match(text, /Estimated tiles: 37/);
  await page.keyboard.press("Escape");
});

await step("calculator pre fills from a product link", async () => {
  await page.goto(`${base}/tile-calculator?surface=bianco-slab&tile=2400x1200`, { waitUntil: "load" });
  const fields = page.locator("form input[inputmode=decimal]");
  assert.equal(await fields.nth(2).inputValue(), "2400");
  assert.equal(await fields.nth(3).inputValue(), "1200");
});

// Mobile menu
await step("mobile menu opens, lists links and closes on Escape", async () => {
  await page.goto(`${base}/about`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.locator("#mobile-menu");
  await menu.getByRole("link", { name: /Visit Showroom/ }).waitFor();
  assert.equal(await menu.getByRole("link", { name: /About/ }).getAttribute("aria-current"), "page");
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "detached" });
});

// Inspiration lightbox
await step("inspiration lightbox opens and steps with arrow keys", async () => {
  await page.goto(`${base}/inspiration`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Open Minimal living" }).click();
  const dialog = page.locator("dialog[open]");
  await dialog.getByText("1 / 12").waitFor();
  await page.keyboard.press("ArrowRight");
  await dialog.getByText("2 / 12").waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Bathrooms", exact: true }).click();
  assert.equal(await page.getByRole("button", { name: /^Open (?!menu)/ }).count(), 2);
});

// My Space: upload, outline, compare
const p2 = page;
await p2.setViewportSize({ width: 1440, height: 1000 });
await step("My Space upload and compare (desktop)", async () => {
  await p2.goto(`${base}/my-space?surface=rovere-spina`, { waitUntil: "load" });
  await p2.getByText("Rovere Spina", { exact: true }).first().waitFor();
  const input = p2.locator("input[type=file]");
  await input.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  await p2.getByText(/not a supported photo/).waitFor();
  // 2×1 px PNG
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR42mP8z8DwnxEIGAAKBwH/0rDtvQAAAABJRU5ErkJggg==", "base64");
  await input.setInputFiles({ name: "room.png", mimeType: "image/png", buffer: png });
  await p2.getByRole("button", { name: "Done marking" }).waitFor();
  assert.equal(await p2.getByRole("button", { name: /corner\./ }).count(), 4);
  const corner = p2.getByRole("button", { name: /Far left corner/ });
  const before = await corner.boundingBox();
  await corner.focus();
  await p2.keyboard.press("Shift+ArrowRight");
  const after = await corner.boundingBox();
  assert.ok(after.x > before.x, "corner moves with the keyboard");
  await p2.getByLabel(/Compare side by side with/).selectOption("pietra-grafite");
  await p2.getByText("B · Pietra Grafite").waitFor();
  await p2.getByRole("button", { name: /Request a quotation/ }).click();
  const dialog = p2.locator("dialog[open]");
  await dialog.getByRole("button", { name: "Skip details" }).click();
  const text = new URL(await dialog.getByRole("link", { name: /Open WhatsApp/ }).getAttribute("href")).searchParams.get("text");
  assert.match(text, /Rovere Spina/);
  assert.match(text, /Room: Living spaces/);
});

await step("enquiry API rejects invalid input", async () => {
  const r = await p2.request.post(`${base}/api/enquiries`, { data: { kind: "nope" } });
  assert.equal(r.status(), 422);
});

await step("no uncaught page errors", async () => {
  assert.deepEqual(errors, []);
});

await browser.close();
const out = results.join("\n");
console.log(out);
writeFileSync(".shots/flows.txt", out);
