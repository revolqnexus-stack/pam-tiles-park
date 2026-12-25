/**
 * Perspective mapping for the My Space visualiser.
 *
 * A flat, tiled plane (width × height px) is projected onto a four sided area
 * of the photo with a CSS matrix3d transform. Corners are given in this order:
 * far left, far right, near right, near left.
 */

export type Point = { x: number; y: number };
export type Quad = [Point, Point, Point, Point];

/** Projective coefficients mapping the unit square onto a quad (Heckbert). */
export function squareToQuad(q: Quad) {
  const [p0, p1, p2, p3] = q;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;

  let g = 0;
  let h = 0;
  if (Math.abs(dx3) > 1e-12 || Math.abs(dy3) > 1e-12) {
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-12) return null;
    g = (dx3 * dy2 - dx2 * dy3) / det;
    h = (dx1 * dy3 - dx3 * dy1) / det;
  }
  return {
    a: p1.x - p0.x + g * p1.x,
    b: p3.x - p0.x + h * p3.x,
    c: p0.x,
    d: p1.y - p0.y + g * p1.y,
    e: p3.y - p0.y + h * p3.y,
    f: p0.y,
    g,
    h,
  };
}

/** Projects (u, v) in the unit square through the coefficients. */
export function project(m: NonNullable<ReturnType<typeof squareToQuad>>, u: number, v: number): Point {
  const w = m.g * u + m.h * v + 1;
  return { x: (m.a * u + m.b * v + m.c) / w, y: (m.d * u + m.e * v + m.f) / w };
}

/**
 * CSS matrix3d that maps an element of size width × height (transform origin
 * at 0 0) onto the quad. Returns null for degenerate quads.
 */
export function quadToMatrix3d(q: Quad, width: number, height: number): string | null {
  const m = squareToQuad(q);
  if (!m) return null;
  const a = m.a / width;
  const d = m.d / width;
  const g = m.g / width;
  const b = m.b / height;
  const e = m.e / height;
  const h = m.h / height;
  // Column major order
  const values = [a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, m.c, m.f, 0, 1];
  if (values.some((v) => !Number.isFinite(v))) return null;
  return `matrix3d(${values.map((v) => +v.toFixed(10)).join(",")})`;
}

/**
 * The marked area is what the visitor sees covered. To fake depth, the tiled
 * plane widens its near edge by `perspective` (0 = flat) while the marked
 * area still clips it, so tiles shrink towards the far edge.
 */
export function planeFromMask(mask: Quad, perspective: number): Quad {
  const [farL, farR, nearR, nearL] = mask;
  const dx = nearR.x - nearL.x;
  const dy = nearR.y - nearL.y;
  const k = Math.max(0, perspective);
  return [
    farL,
    farR,
    { x: nearR.x + dx * k, y: nearR.y + dy * k },
    { x: nearL.x - dx * k, y: nearL.y - dy * k },
  ];
}

/** True when the four corners form a simple convex shape in the expected order. */
export function isConvex(q: Quad): boolean {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i];
    const b = q[(i + 1) % 4];
    const c = q[(i + 2) % 4];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cross) < 1e-9) return false;
    const s = Math.sign(cross);
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}
