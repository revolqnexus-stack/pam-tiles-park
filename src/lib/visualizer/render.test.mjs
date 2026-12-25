import { test } from "node:test";
import assert from "node:assert/strict";
import { project, squareToQuad } from "./perspective.ts";
import { hash01, layoutFor, planeWidth, quadToSquare, renderTiles } from "./render.ts";

const quad = [
  { x: 300, y: 200 },
  { x: 700, y: 200 },
  { x: 950, y: 600 },
  { x: 50, y: 600 },
];

test("quadToSquare inverts squareToQuad", () => {
  const fwd = squareToQuad(quad);
  const inv = quadToSquare(quad);
  for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1], [0.3, 0.7]]) {
    const p = project(fwd, s, t);
    const w = inv[6] * p.x + inv[7] * p.y + inv[8];
    assert.ok(Math.abs((inv[0] * p.x + inv[1] * p.y + inv[2]) / w - s) < 1e-6);
    assert.ok(Math.abs((inv[3] * p.x + inv[4] * p.y + inv[5]) / w - t) < 1e-6);
  }
});

test("wood planks run away from the viewer; tiles keep their size", () => {
  assert.deepEqual(layoutFor({ lengthMm: 1200, widthMm: 200, wood: true, glossy: false }).a, 0.2);
  const tile = layoutFor({ lengthMm: 800, widthMm: 800, wood: false, glossy: false });
  assert.equal(tile.a, 0.8);
  assert.equal(tile.b, 0.8);
});

test("plane width grows with perspective so the near edge keeps its real width", () => {
  assert.equal(planeWidth(3, 0), 3);
  assert.equal(planeWidth(3, 0.5), 6);
});

test("hash01 is deterministic and in range", () => {
  const v = hash01(12, -4);
  assert.equal(v, hash01(12, -4));
  assert.ok(v >= 0 && v < 1);
});

test("renderTiles fills only covered pixels", () => {
  const width = 40;
  const height = 30;
  const tex = new Uint8ClampedArray(16 * 16 * 4).fill(200);
  const coverage = new Uint8ClampedArray(width * height);
  for (let y = 15; y < height; y++) for (let x = 0; x < width; x++) coverage[y * width + x] = 255;
  const out = new Uint8ClampedArray(width * height * 4);
  renderTiles(
    {
      width,
      height,
      mask: [{ x: 0, y: 15 }, { x: 40, y: 15 }, { x: 40, y: 30 }, { x: 0, y: 30 }],
      perspective: 0.5,
      depth: 0.5,
      nearWidthM: 3,
      layout: layoutFor({ lengthMm: 600, widthMm: 600, wood: false, glossy: false }),
      glossy: false,
      grout: true,
      mips: [{ w: 16, h: 16, data: tex }],
      shade: new Uint8ClampedArray(width * height).fill(128),
      coverage,
    },
    out,
  );
  assert.equal(out[(5 * width + 5) * 4 + 3], 0);
  assert.equal(out[(25 * width + 5) * 4 + 3], 255);
  assert.ok(out[(25 * width + 5) * 4] > 0);
});
