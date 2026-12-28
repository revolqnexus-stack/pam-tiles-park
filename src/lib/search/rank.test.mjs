import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeIndex, matchLabel, rank } from "./rank.mjs";

const enc = (v) =>
  Buffer.from(Int8Array.from(v, (x) => Math.round(x * 127)).buffer).toString(
    "base64",
  );

test("decodes int8 vectors to unit length", () => {
  const idx = decodeIndex({
    items: [{ id: "a", vectors: [enc([0.6, 0.8, 0])] }],
  });
  const v = idx.items[0].vectors[0];
  assert.ok(Math.abs(Math.hypot(...v) - 1) < 1e-6);
});

test("ranks by the best crop against the best product image", () => {
  const idx = decodeIndex({
    items: [
      { id: "basin", kind: "fitting", vectors: [enc([1, 0, 0])] },
      {
        id: "tile",
        kind: "tile",
        vectors: [enc([0, 1, 0]), enc([0.7, 0.7, 0])],
      },
    ],
  });
  const r = rank(idx, [[0, 1, 0]]);
  assert.equal(r[0].item.id, "tile");
  assert.ok(r[0].score > 0.99);
  assert.equal(rank(idx, [[0, 1, 0]], { kind: "fitting" })[0].item.id, "basin");
});

test("labels never claim an exact match", () => {
  for (const s of [0.99, 0.7, 0.2])
    assert.doesNotMatch(matchLabel(s), /exact/i);
});
