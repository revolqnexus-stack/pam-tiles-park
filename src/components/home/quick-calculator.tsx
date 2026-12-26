"use client";

import { useState } from "react";
import { TextLink } from "@/components/ui/button";
import { calculateTiles } from "@/lib/calculations/tiles";

const TILE_SIZES = [
  { id: "600x600", label: "600 × 600 mm", l: 600, w: 600 },
  { id: "800x800", label: "800 × 800 mm", l: 800, w: 800 },
  { id: "1200x600", label: "1200 × 600 mm", l: 1200, w: 600 },
  { id: "1600x800", label: "1600 × 800 mm", l: 1600, w: 800 },
  { id: "300x300", label: "300 × 300 mm", l: 300, w: 300 },
];

/** Small inline estimate in feet, the way most rooms are measured locally */
export function QuickCalculator() {
  const [len, setLen] = useState("12");
  const [wid, setWid] = useState("10");
  const [tile, setTile] = useState(TILE_SIZES[0].id);
  const t = TILE_SIZES.find((x) => x.id === tile)!;
  const L = Number(len);
  const W = Number(wid);
  const valid = L > 0 && W > 0 && L <= 500 && W <= 500;
  const r = valid ? calculateTiles({ roomLength: L, roomWidth: W, roomUnit: "ft", tileLength: t.l, tileWidth: t.w, tileUnit: "mm", wastagePercent: 10 }) : null;

  const field = "min-h-11 w-full rounded-full bg-chalk px-4 body-5 tabular-nums ring-1 ring-line focus:ring-olive focus:outline-none";

  return (
    <section aria-labelledby="quick-calc-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 pt-4 pb-20 md:pb-24 lg:px-12">
        <div className="grid gap-6 rounded-3xl bg-stone/35 p-6 md:grid-cols-12 md:items-end md:p-8">
          <div className="md:col-span-4">
            <p className="eyebrow section-no text-olive">Quick estimate</p>
            <h2 id="quick-calc-title" className="heading-4 mt-3">
              Tiles for a room, <em>in seconds.</em>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:col-span-5">
            <label className="flex flex-col gap-1.5">
              <span className="caption-4 text-ink-soft">Length (ft)</span>
              <input inputMode="decimal" value={len} onChange={(e) => setLen(e.target.value)} className={field} aria-invalid={!valid} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="caption-4 text-ink-soft">Width (ft)</span>
              <input inputMode="decimal" value={wid} onChange={(e) => setWid(e.target.value)} className={field} aria-invalid={!valid} />
            </label>
            <label className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
              <span className="caption-4 text-ink-soft">Tile</span>
              <select value={tile} onChange={(e) => setTile(e.target.value)} className={`${field} appearance-none`}>
                {TILE_SIZES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex items-end justify-between gap-4 md:col-span-3 md:flex-col md:items-end">
            <p aria-live="polite" className="text-right">
              {r ? (
                <>
                  <span className="heading-2 block leading-none tabular-nums">{r.estimatedTiles}</span>
                  <span className="caption-5 text-ink-soft">
                    tiles · {Math.round(r.roomAreaFt2)} sq ft · 10% wastage
                  </span>
                </>
              ) : (
                <span className="body-6 text-ink-soft">Enter a length and width in feet.</span>
              )}
            </p>
            <TextLink href="/tile-calculator">Full calculator</TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
