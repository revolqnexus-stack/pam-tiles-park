import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMessage, whatsappUrl } from "./messages.ts";

const businessName = "Sri Sudhakar Tiles Studio";

test("product message matches the agreed format", () => {
  const msg = buildMessage({
    kind: "product",
    businessName,
    product: { name: "Statuario Bianco", category: "Marble look", finish: "Glossy" },
  });
  assert.equal(
    msg,
    "Hello Sri Sudhakar Tiles Studio.\nI am interested in the following tile:\n\nProduct: Statuario Bianco\nCategory: Marble look\nFinish: Glossy\n\nCould you share more details?",
  );
});

test("URL encodes newlines, ampersands, hashes and non Latin text", () => {
  const msg = "Hello & welcome #1\nధన్యవాదాలు ?";
  const url = whatsappUrl("+91 95736-37212", msg);
  assert.ok(url.startsWith("https://wa.me/919573637212?text="));
  const text = new URL(url).searchParams.get("text");
  assert.equal(text, msg);
  assert.ok(!url.includes(" "));
  assert.ok(url.includes("%0A"));
  assert.ok(url.includes("%26"));
  assert.ok(url.includes("%23"));
});

test("quotation includes calculator figures", () => {
  const msg = buildMessage({
    kind: "quotation",
    businessName,
    quantity: { roomArea: "120 sq ft", tileSize: "1200 × 600 mm", wastagePercent: 8, estimatedTiles: 17 },
  });
  assert.match(msg, /Estimated tiles: 17/);
  assert.match(msg, /Wastage allowance: 8%/);
});

test("free text is trimmed and length limited", () => {
  const msg = buildMessage({ kind: "general", businessName, message: "  hi   there  ", name: "x".repeat(900) });
  assert.match(msg, /\n\nhi there\n/);
  assert.ok(msg.length < 700);
});
