import { test } from "node:test";
import assert from "node:assert/strict";
import { floorArea, groutSvg, tilesFor, wallArea } from "./bathroom.ts";

test("floor tiles for a 2.4 × 1.8 m bathroom in 600 × 600 mm", () => {
  // 4.32 m² × 1.1 = 4.752 m² / 0.36 m² = 13.2 → 14
  assert.equal(tilesFor(floorArea({ widthM: 2.4, depthM: 1.8 }), 600, 600), 14);
});

test("exact fits do not gain a tile from float noise", () => {
  // 3.6 m² with no wastage / 0.36 = exactly 10
  assert.equal(tilesFor(3.6, 600, 600, 0), 10);
});

test("wall area takes off one door", () => {
  // 2 × (2.4 + 1.8) × 2.1 = 17.64, less 0.8 × 2.1 = 1.68 → 15.96
  assert.equal(Number(wallArea({ widthM: 2.4, depthM: 1.8 }, 2.1).toFixed(2)), 15.96);
  // Below door height the door still only removes what is tiled
  // 2 × (2 + 2) × 1.2 = 9.6, less 0.8 × 1.2 = 0.96 → 8.64
  assert.equal(Number(wallArea({ widthM: 2, depthM: 2 }, 1.2).toFixed(2)), 8.64);
});

test("grout overlay is a tileable SVG of cols × rows tiles", () => {
  const g = groutSvg({ tileW: 100, tileH: 50, layout: "brick", grout: "#ccc", groutPx: 2 });
  assert.equal(g.width, 400);
  assert.equal(g.height, 200);
  assert.ok(g.uri.startsWith('url("data:image/svg+xml,'));
});
