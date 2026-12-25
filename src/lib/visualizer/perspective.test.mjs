import { test } from "node:test";
import assert from "node:assert/strict";
import { isConvex, planeFromMask, project, quadToMatrix3d, squareToQuad } from "./perspective.ts";

const close = (a, b) => Math.abs(a - b) < 1e-6;
const trapezoid = [
  { x: 300, y: 400 },
  { x: 700, y: 400 },
  { x: 1000, y: 800 },
  { x: 0, y: 800 },
];

test("unit square corners land exactly on the quad corners", () => {
  const m = squareToQuad(trapezoid);
  const corners = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  corners.forEach(([u, v], i) => {
    const p = project(m, u, v);
    assert.ok(close(p.x, trapezoid[i].x) && close(p.y, trapezoid[i].y), `corner ${i}`);
  });
});

test("perspective foreshortens: the far half of the plane is shorter on screen", () => {
  const m = squareToQuad(trapezoid);
  const mid = project(m, 0.5, 0.5).y;
  assert.ok(mid - 400 < 800 - mid, "midline sits closer to the far edge");
});

test("matrix3d applied to element corners reproduces the quad", () => {
  const W = 1000;
  const H = 600;
  const css = quadToMatrix3d(trapezoid, W, H);
  const v = css.slice(9, -1).split(",").map(Number);
  // Column major 4x4; apply to (x, y, 0, 1)
  const apply = (x, y) => {
    const X = v[0] * x + v[4] * y + v[12];
    const Y = v[1] * x + v[5] * y + v[13];
    const Wc = v[3] * x + v[7] * y + v[15];
    return { x: X / Wc, y: Y / Wc };
  };
  [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ].forEach(([x, y], i) => {
    const p = apply(x, y);
    assert.ok(close(p.x, trapezoid[i].x) && close(p.y, trapezoid[i].y), `element corner ${i}`);
  });
});

test("rectangles produce an affine (non perspective) matrix", () => {
  const m = squareToQuad([
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 5 },
    { x: 0, y: 5 },
  ]);
  assert.equal(m.g, 0);
  assert.equal(m.h, 0);
});

test("plane widening keeps the far edge and widens the near edge", () => {
  const plane = planeFromMask(trapezoid, 0.5);
  assert.deepEqual(plane[0], trapezoid[0]);
  assert.equal(plane[2].x, 1500);
  assert.equal(plane[3].x, -500);
});

test("convexity check catches crossed corners", () => {
  assert.ok(isConvex(trapezoid));
  assert.ok(!isConvex([trapezoid[0], trapezoid[2], trapezoid[1], trapezoid[3]]));
});
