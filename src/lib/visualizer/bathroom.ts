/**
 * Bathroom planner maths and textures. Kept free of React so it can be unit
 * tested with Node.
 */

export type WallLayout = "stacked" | "brick";

/** Deterministic 0..1 noise, so the same tile always gets the same shade */
function noise(i: number, j: number) {
  const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * SVG overlay that draws grout joints and a faint per tile shade over a
 * continuous material photo. One repeat covers `cols` × `rows` tiles so
 * the shading does not repeat on every tile.
 */
export function groutSvg(opts: {
  tileW: number;
  tileH: number;
  layout: WallLayout;
  grout: string;
  groutPx: number;
  cols?: number;
  rows?: number;
}): { uri: string; width: number; height: number } {
  const { tileW, tileH, layout, grout, groutPx } = opts;
  const cols = opts.cols ?? 4;
  const rows = opts.rows ?? 4; // even, so brick offsets line up across repeats
  const W = cols * tileW;
  const H = rows * tileH;
  const parts: string[] = [];
  for (let r = 0; r < rows; r++) {
    const shift = layout === "brick" && r % 2 === 1 ? tileW / 2 : 0;
    for (let c = -1; c < cols; c++) {
      const x = c * tileW + shift;
      if (x + tileW <= 0 || x >= W) continue;
      const n = noise(c < 0 ? cols - 1 : c, r);
      const shade = n > 0.5 ? "#fff" : "#000";
      const a = (Math.abs(n - 0.5) * 0.11).toFixed(3);
      parts.push(`<rect x="${x.toFixed(2)}" y="${(r * tileH).toFixed(2)}" width="${tileW.toFixed(2)}" height="${tileH.toFixed(2)}" fill="${shade}" fill-opacity="${a}"/>`);
      // Joint on the left and top edge of every tile
      parts.push(`<rect x="${(x - groutPx / 2).toFixed(2)}" y="${(r * tileH).toFixed(2)}" width="${groutPx.toFixed(2)}" height="${tileH.toFixed(2)}" fill="${grout}"/>`);
    }
    parts.push(`<rect x="0" y="${(r * tileH - groutPx / 2).toFixed(2)}" width="${W.toFixed(2)}" height="${groutPx.toFixed(2)}" fill="${grout}"/>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W.toFixed(2)}" height="${H.toFixed(2)}" viewBox="0 0 ${W.toFixed(2)} ${H.toFixed(2)}">${parts.join("")}</svg>`;
  return { uri: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, width: W, height: H };
}

export type BathroomSize = { widthM: number; depthM: number };

/** Tile count for an area, with a wastage allowance, rounded up */
export function tilesFor(areaM2: number, tileLmm: number, tileWmm: number, wastagePercent = 10): number {
  const tile = (tileLmm / 1000) * (tileWmm / 1000);
  if (tile <= 0 || areaM2 <= 0) return 0;
  // Round to 6 places first so float noise never adds a tile
  return Math.ceil(Number(((areaM2 * (1 + wastagePercent / 100)) / tile).toFixed(6)));
}

export function floorArea(size: BathroomSize): number {
  return size.widthM * size.depthM;
}

/** Four walls tiled to `heightM`, less one standard door opening */
export function wallArea(size: BathroomSize, heightM: number): number {
  const gross = 2 * (size.widthM + size.depthM) * heightM;
  const door = 0.8 * Math.min(2.1, heightM);
  return Math.max(0, gross - door);
}
