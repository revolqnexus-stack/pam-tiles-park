// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateTiles, toMetres, validateTileInput } from "./tiles.ts";

const base = { roomUnit: "m", tileUnit: "mm", wastagePercent: 0 };

test("unit conversion is exact", () => {
  assert.equal(toMetres(1, "ft"), 0.3048);
  assert.equal(toMetres(600, "mm"), 0.6);
  assert.equal(toMetres(60, "cm"), 0.6);
  assert.equal(toMetres(3, "m"), 3);
});

test("4 m × 3 m with 600 × 600 mm tiles and no wastage", () => {
  const r = calculateTiles({ ...base, roomLength: 4, roomWidth: 3, tileLength: 600, tileWidth: 600 });
  assert.ok(Math.abs(r.roomAreaM2 - 12) < 1e-9);
  assert.ok(Math.abs(r.tileAreaM2 - 0.36) < 1e-9);
  // 12 / 0.36 = 33.33 → 34
  assert.equal(r.estimatedTiles, 34);
  assert.equal(r.additionalTiles, 0);
});

test("wastage is applied before rounding up", () => {
  const r = calculateTiles({ ...base, roomLength: 4, roomWidth: 3, tileLength: 600, tileWidth: 600, wastagePercent: 10 });
  // 12 × 1.1 / 0.36 = 36.67 → 37
  assert.equal(r.estimatedTiles, 37);
  assert.equal(r.baseTiles, 34);
  assert.equal(r.additionalTiles, 3);
});

test("exact fits do not round up because of floating point noise", () => {
  // 1.2 m × 0.6 m room with 600 × 600 mm tiles = exactly 2 tiles
  const r = calculateTiles({ ...base, roomLength: 1.2, roomWidth: 0.6, tileLength: 600, tileWidth: 600 });
  assert.equal(r.estimatedTiles, 2);
});

test("feet room with millimetre tiles", () => {
  // 12 ft × 10 ft = 120 sq ft = 11.148 m²; 600×1200 mm = 0.72 m²; ×1.08 = 16.72 → 17
  const r = calculateTiles({
    roomLength: 12, roomWidth: 10, roomUnit: "ft",
    tileLength: 1200, tileWidth: 600, tileUnit: "mm", wastagePercent: 8,
  });
  assert.ok(Math.abs(r.roomAreaFt2 - 120) < 1e-9);
  assert.equal(r.estimatedTiles, 17);
});

test("centimetre tiles", () => {
  const r = calculateTiles({ ...base, roomLength: 2, roomWidth: 2, tileLength: 30, tileWidth: 30, tileUnit: "cm" });
  // 4 / 0.09 = 44.4 → 45
  assert.equal(r.estimatedTiles, 45);
});

test("validation rejects bad input", () => {
  assert.match(validateTileInput({ ...base, roomLength: 0, roomWidth: 3, tileLength: 600, tileWidth: 600 }), /Room length/);
  assert.match(validateTileInput({ ...base, roomLength: 4, roomWidth: 3, tileLength: 600, tileWidth: 600, wastagePercent: 80 }), /Wastage/);
  assert.match(validateTileInput({ roomLength: 2, roomWidth: 2, roomUnit: "mm", tileLength: 600, tileWidth: 600, tileUnit: "mm", wastagePercent: 5 }), /larger than the room/);
  assert.equal(validateTileInput({ ...base, roomLength: 4, roomWidth: 3, tileLength: 600, tileWidth: 600, wastagePercent: 10 }), null);
});
