/**
 * Browser tile renderer for My Space. A port of scripts/render-tiles.py:
 * tiles at their real size, a joint between every tile, a slightly different
 * window of the texture on each tile, and the photo's own light kept on top.
 *
 * Geometry: the marked area (mask) is what gets covered. The tiled plane is
 * the mask with its near edge widened by `perspective`, mapped onto a real
 * rectangle widthM × depthM metres with a projective transform.
 *
 * Kept free of React and the DOM apart from ImageData so it can be tested.
 */
import { planeFromMask, squareToQuad, type Quad } from "./perspective.ts";

export type Layout = {
  /** Tile size across the floor (metres) */
  a: number;
  /** Tile size away from the viewer (metres) */
  b: number;
  stagger: "none" | "half" | "random-col";
  /** Joint width (metres) */
  joint: number;
  /**
   * The texture is already a laid pattern (herringbone, chevron, mosaic
   * sheet): repeat it continuously with no extra joints. `a` is
   * then the real width of one texture repeat.
   */
  pattern?: boolean;
};

export type TileSpec = {
  lengthMm: number;
  widthMm: number;
  wood: boolean;
  glossy: boolean;
  /** Pieces per texture width when the texture shows a laid pattern */
  patternPieces?: number;
};

export function layoutFor(spec: TileSpec): Layout {
  const L = spec.lengthMm / 1000;
  const W = spec.widthMm / 1000;
  if (spec.patternPieces) return { a: L * spec.patternPieces, b: L * spec.patternPieces, stagger: "none", joint: 0, pattern: true };
  if (spec.wood) return { a: W, b: L, stagger: "random-col", joint: 0.0015 };
  return { a: L, b: W, stagger: "none", joint: Math.max(L, W) < 1.5 ? 0.002 : 0.0015 };
}

/** Real width of the whole plane, given the real width of the mask's near edge. */
export function planeWidth(maskNearWidthM: number, perspective: number) {
  return maskNearWidthM * (1 + 2 * Math.max(0, perspective));
}

/** Inverse of the unit square to quad map: pixel to (s, t) in the unit square. */
export function quadToSquare(q: Quad) {
  const m = squareToQuad(q);
  if (!m) return null;
  // Forward matrix [a b c; d e f; g h 1] applied to (s, t, 1)
  const A = [m.a, m.b, m.c, m.d, m.e, m.f, m.g, m.h, 1];
  const [a, b, c, d, e, f, g, h, i] = A;
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  if (Math.abs(det) < 1e-12) return null;
  return [
    (e * i - f * h) / det,
    (c * h - b * i) / det,
    (b * f - c * e) / det,
    (f * g - d * i) / det,
    (a * i - c * g) / det,
    (c * d - a * f) / det,
    (d * h - e * g) / det,
    (b * g - a * h) / det,
    (a * e - b * d) / det,
  ];
}

/** Deterministic value in [0, 1) for an integer cell. */
export function hash01(x: number, y: number) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export type Mip = { w: number; h: number; data: Uint8ClampedArray };

export type RenderInput = {
  width: number;
  height: number;
  /** Mask corners in pixels: far left, far right, near right, near left */
  mask: Quad;
  perspective: number;
  /** Plane depth relative to its width */
  depth: number;
  /** Real width of the mask's near edge (metres) */
  nearWidthM: number;
  layout: Layout;
  glossy: boolean;
  grout: boolean;
  /** Texture mip chain, level 0 first */
  mips: Mip[];
  /** Blurred luminance of the photo at render size, 0 to 255 */
  shade: Uint8ClampedArray;
  /** Mask coverage at render size, 0 to 255 (antialiased edge) */
  coverage: Uint8ClampedArray;
};

/** Renders the tile layer (RGBA, alpha = coverage) into `out`. */
export function renderTiles(input: RenderInput, out: Uint8ClampedArray) {
  const { width, height, layout, mips, shade, coverage } = input;
  out.fill(0);
  const plane = planeFromMask(input.mask, input.perspective);
  const inv = quadToSquare(plane);
  if (!inv || mips.length === 0) return;
  const W = planeWidth(input.nearWidthM, input.perspective);
  const D = W * input.depth;
  const { a, b } = layout;
  const half = input.grout ? layout.joint / 2 : 0;

  // Texture window per tile: 82% of the texture, at the tile's proportions
  const base = mips[0];
  // Patterns keep the proportions of the texture itself
  const pb = layout.pattern ? a * (base.h / base.w) : b;
  const ra = a / b;
  const ww = Math.min(base.w, base.h * ra) * 0.82;
  const wh = ww / ra;
  const texelsPerM = ww / a;

  // Grout colour from the texture's mean, darker for light tiles
  const top = mips[mips.length - 1];
  let mr = 0, mg = 0, mb = 0;
  for (let k = 0; k < top.data.length; k += 4) {
    mr += top.data[k];
    mg += top.data[k + 1];
    mb += top.data[k + 2];
  }
  const n = top.data.length / 4;
  mr /= n; mg /= n; mb /= n;
  const lum = 0.299 * mr + 0.587 * mg + 0.114 * mb;
  const gk = lum > 110 ? 0.7 : 1.45;
  const groutRGB = [Math.min(255, mr * gk), Math.min(255, mg * gk), Math.min(255, mb * gk)];

  // Typical light level on the floor, so the photo's light is relative to it
  const samples: number[] = [];
  const step = Math.max(1, Math.floor((width * height) / 4000));
  for (let p = 0; p < width * height; p += step) if (coverage[p] > 250) samples.push(shade[p]);
  samples.sort((x, y) => x - y);
  const ref = Math.max(1, samples.length ? samples[samples.length >> 1] : 128);

  const [i0, i1, i2, i3, i4, i5, i6, i7, i8] = inv;
  const toPlane = (x: number, y: number, o: { u: number; v: number }) => {
    const w = i6 * x + i7 * y + i8;
    const s = (i0 * x + i1 * y + i2) / w;
    const t = (i3 * x + i4 * y + i5) / w;
    o.u = s * W;
    o.v = (1 - t) * D;
  };
  const p0 = { u: 0, v: 0 };
  const px = { u: 0, v: 0 };
  const py = { u: 0, v: 0 };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const cov = coverage[idx];
      if (cov === 0) continue;
      toPlane(x + 0.5, y + 0.5, p0);
      toPlane(x + 1.5, y + 0.5, px);
      toPlane(x + 0.5, y + 1.5, py);
      // Metres per pixel, for mip selection and soft joints
      const mpp = Math.max(Math.hypot(px.u - p0.u, px.v - p0.v), Math.hypot(py.u - p0.u, py.v - p0.v), 1e-6);

      let u = p0.u + a / 2;
      let v = p0.v;
      if (layout.stagger === "random-col") {
        const col = Math.floor(u / a);
        v += hash01(col, col * 7 + 3) * b;
      } else if (layout.stagger === "half") {
        const row = Math.floor(v / b);
        u += (row & 1) * (a / 2);
      }
      if (layout.pattern) {
        // Repeat the photographed pattern sheet as it is
        const ri = Math.floor(u / a);
        const rj = Math.floor(v / pb);
        // Plain wrap: mirroring a photographed pattern turns it into chevrons
        // or diamonds, which reads worse than a soft seam
        const qx = u / a - ri;
        const qy = v / pb - rj;
        const level = Math.min(mips.length - 1, Math.max(0, Math.floor(Math.log2(Math.max((base.w / a) * mpp, 1e-6)))));
        const mip = mips[level];
        const sx = Math.min(mip.w - 1, Math.max(0, (qx * mip.w) | 0));
        const sy = Math.min(mip.h - 1, Math.max(0, (qy * mip.h) | 0));
        const t = (sy * mip.w + sx) * 4;
        let sh = Math.min(1.75, Math.max(0.22, shade[idx] / ref));
        if (input.glossy && sh > 1) sh = 1 + (sh - 1) * 1.25;
        const o = idx * 4;
        out[o] = mip.data[t] * sh;
        out[o + 1] = mip.data[t + 1] * sh;
        out[o + 2] = mip.data[t + 2] * sh;
        out[o + 3] = cov;
        continue;
      }

      const ti = Math.floor(u / a);
      const tj = Math.floor(v / b);
      let fx = u / a - ti;
      const fy = v / b - tj;

      // Texture lookup with a per tile window and flip
      if (hash01(ti + 3, tj + 17) > 0.5) fx = 1 - fx;
      const ox = hash01(ti, tj) * (base.w - ww);
      const oy = hash01(tj + 5, ti + 9) * (base.h - wh);
      const level = Math.min(mips.length - 1, Math.max(0, Math.floor(Math.log2(Math.max(texelsPerM * mpp, 1e-6)))));
      const mip = mips[level];
      const k = 1 << level;
      const sx = Math.min(mip.w - 1, Math.max(0, ((ox + fx * ww) / k) | 0));
      const sy = Math.min(mip.h - 1, Math.max(0, ((oy + fy * wh) / k) | 0));
      const t = (sy * mip.w + sx) * 4;
      const tone = 1 + (hash01(ti + 21, tj + 4) - 0.5) * 0.05;
      let r = mip.data[t] * tone;
      let g = mip.data[t + 1] * tone;
      let bl = mip.data[t + 2] * tone;

      if (half > 0) {
        // Distance to the nearest joint in metres; blend by pixel footprint
        const du = Math.min(fx, 1 - fx) * a;
        const dv = Math.min(fy, 1 - fy) * b;
        const d = Math.min(du, dv);
        const jw = Math.min(1, Math.max(0, (half - d) / mpp + 0.5));
        if (jw > 0) {
          r += (groutRGB[0] - r) * jw;
          g += (groutRGB[1] - g) * jw;
          bl += (groutRGB[2] - bl) * jw;
        }
      }

      let sh = Math.min(1.75, Math.max(0.22, shade[idx] / ref));
      if (input.glossy && sh > 1) sh = 1 + (sh - 1) * 1.25;
      const o = idx * 4;
      out[o] = r * sh;
      out[o + 1] = g * sh;
      out[o + 2] = bl * sh;
      out[o + 3] = cov;
    }
  }
}
