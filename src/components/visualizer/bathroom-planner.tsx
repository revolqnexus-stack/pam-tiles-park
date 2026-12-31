"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import fixtureData from "@/data/planner-fixtures.json";
import { business } from "@/data/business";
import { imageUrl } from "@/data/images";
import { formatSize } from "@/lib/format";
// Planner cut outs are prepared offline from the bundled import
import { staticFittings as fittings, fittingTitle, sanitarywareBrand, type Fitting } from "@/lib/sanitaryware";
import { floorArea, groutSvg, tilesFor, wallArea, type WallLayout } from "@/lib/visualizer/bathroom";
import { quickWhatsappUrl } from "@/lib/whatsapp";
import type { Product } from "@/types/product";

/**
 * Bathroom planner. A CSS 3D room (floor, three walls, ceiling) is tiled at
 * real scale: every plane uses the same pixels per metre, so a 600 mm tile
 * is twice the size of a 300 mm one. The material photo runs continuously
 * under an SVG grout grid with a faint shade per tile. Jaquar fixtures are
 * transparent cut outs from the catalogue, sized from their listed
 * dimensions. Everything is GPU composited; nothing is drawn per frame.
 */

type FixtureImage = { id: string; src: string; w: number; h: number };
type Kind = "wc" | "basin" | "mixer";

const fixtureImages = fixtureData as Record<Kind, FixtureImage[]>;

/** Real heights used to size each cut out, in metres. Mixers have no listed size, so a typical height is used. */
function fixtureHeightM(kind: Kind, f: Fitting): number {
  const size = f.specs.find((s) => s.label === "Size")?.value.match(/\d+/g)?.map(Number);
  if (kind === "wc") return (size?.[2] ?? 400) / 1000;
  if (kind === "basin") return Math.max(0.2, ((size?.[2] ?? 140) / 1000) * 1.9); // image includes the bowl seen from above
  return 0.34;
}

const PX_PER_M = 300;
const H_M = 2.7;
const FRONT_M = 0.6; // floor and side walls run at least this far towards the viewer
const PERSPECTIVE = 800;
const VANITY_TOP_M = 0.82;
const GROUT = "rgba(214,208,197,0.9)";

const WALL_HEIGHTS = [
  { id: 1.2, label: "1.2 m" },
  { id: 2.1, label: "2.1 m" },
  { id: H_M, label: "Full" },
];

const SIZES = [
  { id: "s", label: "1.5 × 1.8 m", w: 1.5, d: 1.8 },
  { id: "m", label: "1.8 × 2.4 m", w: 1.8, d: 2.4 },
  { id: "l", label: "2.4 × 3 m", w: 2.4, d: 3 },
];

type Tab = "floor" | "walls" | "fittings";

function textureStyle(p: Product, s: number, layout: WallLayout, tileHeightM?: number): CSSProperties {
  const size = p.size ?? { lengthMm: 600, widthMm: 600 };
  const tw = (size.lengthMm / 1000) * s;
  const th = (size.widthMm / 1000) * s;
  const g = groutSvg({ tileW: tw, tileH: th, layout, grout: GROUT, groutPx: Math.max(1, s * 0.003) });
  // The photo spans at least two tiles so veins run across joints
  const span = Math.max(tw * 2, 1.6 * s);
  return {
    backgroundImage: `${g.uri}, url("${imageUrl(p.image, 1200)}")`,
    backgroundSize: `${g.width}px ${g.height}px, ${span}px auto`,
    backgroundRepeat: "repeat, repeat",
    // Joints start from the floor line, as a tiler would set out the wall
    backgroundPosition: tileHeightM !== undefined ? `0 ${(tileHeightM * s) % g.height}px, 0 0` : "0 0, 0 0",
    backgroundColor: "#dccdb9",
  };
}

export function BathroomPlanner({ products, compact = false }: { products: Product[]; compact?: boolean }) {
  const tiles = useMemo(
    // Herringbone, chevron and plank photos already carry their own pattern
    () => products.filter((p) => p.size && !/spina|chevron|deck|cedro/.test(p.slug)),
    [products],
  );
  const pick = (slug: string) => tiles.find((t) => t.slug === slug) ?? tiles[0];

  const fixtures = useMemo(() => {
    const byId = new Map(fittings.map((f) => [f.id, f]));
    const out = {} as Record<Kind, { img: FixtureImage; f: Fitting }[]>;
    (Object.keys(fixtureImages) as Kind[]).forEach((k) => {
      out[k] = fixtureImages[k].map((img) => ({ img, f: byId.get(img.id)! })).filter((x) => x.f);
    });
    return out;
  }, []);

  const [floor, setFloor] = useState(() => pick("pietra-grafite"));
  const [wall, setWall] = useState(() => pick("statuario-bianco"));
  const [layout, setLayout] = useState<WallLayout>("stacked");
  const [wallH, setWallH] = useState(2.1);
  const [sizeId, setSizeId] = useState("m");
  const [wc, setWc] = useState(0);
  const [basin, setBasin] = useState(0);
  const [mixer, setMixer] = useState(0);
  const [tab, setTab] = useState<Tab>("floor");

  const chosen = SIZES.find((x) => x.id === sizeId)!;
  // The camera looks across the longer side, the way a bathroom is photographed
  const size = { ...chosen, w: Math.max(chosen.w, chosen.d), d: Math.min(chosen.w, chosen.d) };

  // Fit the fixed size stage to its box
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 1200, h: 760 });
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const narrow = box.w < 640;
  const stage = narrow ? { w: 900, h: 1000 } : { w: 1200, h: 760 };
  const k = box.w / stage.w;

  const s = PX_PER_M;
  const W = size.w * s;
  const D = size.d * s;
  // Bring the open front towards the camera until the side walls leave the frame
  const F = Math.max(FRONT_M * s, PERSPECTIVE * (1 - W / (1.04 * stage.w)));
  const H = H_M * s;
  const L = D + F;
  const floorY = stage.h * (narrow ? 0.78 : 0.82);

  const floorStyle = textureStyle(floor, s, "stacked");
  const wallStyle = textureStyle(wall, s, layout, wallH);

  const wcSel = fixtures.wc[wc];
  const basinSel = fixtures.basin[basin];
  const mixerSel = fixtures.mixer[mixer];

  const floorTiles = floor.size ? tilesFor(floorArea({ widthM: size.w, depthM: size.d }), floor.size.lengthMm, floor.size.widthMm) : 0;
  const wallM2 = wallArea({ widthM: size.w, depthM: size.d }, wallH);
  const wallTiles = wall.size ? tilesFor(wallM2, wall.size.lengthMm, wall.size.widthMm) : 0;

  const message = [
    `Hello ${business.name}. I planned a bathroom on your website:`,
    "",
    `Room: ${size.label}`,
    `Floor: ${floor.name}${floor.size ? `, ${formatSize(floor.size)}` : ""} (about ${floorTiles} tiles)`,
    `Walls: ${wall.name}${wall.size ? `, ${formatSize(wall.size)}` : ""}, ${layout === "brick" ? "brick" : "stacked"} layout, tiled to ${wallH === H_M ? "the ceiling" : `${wallH} m`} (about ${wallTiles} tiles)`,
    `WC: ${sanitarywareBrand} ${fittingTitle(wcSel.f)}, ${wcSel.f.code}`,
    `Basin: ${sanitarywareBrand} ${fittingTitle(basinSel.f)}, ${basinSel.f.code}`,
    `Mixer: ${sanitarywareBrand} ${fittingTitle(mixerSel.f)}, ${mixerSel.f.code}`,
    "",
    "Could you share prices and availability?",
  ].join("\n");

  // Placement, in metres from the back wall centre
  const wcH = fixtureHeightM("wc", wcSel.f);
  const wallHung = /wall hung/i.test(wcSel.f.name);
  const wcLift = wallHung ? 0.12 : 0;
  const wcX = -size.w / 2 + 0.55;
  const vanityW = Math.min(1, size.w * 0.42);
  const vanityX = size.w / 2 - vanityW / 2 - 0.12;
  const basinH = fixtureHeightM("basin", basinSel.f);
  const mixerH = fixtureHeightM("mixer", mixerSel.f);

  const plane = (style: CSSProperties): CSSProperties => ({ position: "absolute", transformStyle: "preserve-3d", ...style });

  const billboard = (img: FixtureImage, heightM: number, xM: number, bottomM: number, zM: number): CSSProperties => {
    const h = heightM * s;
    const w = (img.w / img.h) * h;
    return plane({ left: xM * s - w / 2, top: -(bottomM * s) - h, width: w, height: h, transform: `translateZ(${-D + zM * s}px)` });
  };

  return (
    <div className={`grid gap-6 ${compact ? "" : "lg:grid-cols-12 lg:gap-8"}`}>
      <div className={compact ? "" : "lg:col-span-8"}>
        <div
          ref={boxRef}
          className="relative overflow-hidden rounded-3xl bg-graphite"
          style={{ aspectRatio: `${stage.w} / ${stage.h}` }}
          role="img"
          aria-label={`Bathroom preview: ${floor.name} floor, ${wall.name} walls, ${sanitarywareBrand} WC, basin and mixer`}
        >
          <div className="absolute top-0 left-0 origin-top-left" style={{ width: stage.w, height: stage.h, transform: `scale(${k})` }}>
            <div className="absolute inset-0" style={{ perspective: `${PERSPECTIVE}px`, perspectiveOrigin: `50% ${floorY - 1.62 * s}px` }}>
              <div style={plane({ left: stage.w / 2, top: floorY, width: 0, height: 0 })}>
                {/* Floor */}
                <div
                  style={plane({ left: -W / 2, top: -L, width: W, height: L, transformOrigin: "50% 100%", transform: `translateZ(${F}px) rotateX(90deg)`, ...floorStyle })}
                >
                  <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(37,37,34,0.38), rgba(37,37,34,0.05) 45%, rgba(255,255,255,0.06))" }} />
                  {/* Contact shadows */}
                  <div className="absolute rounded-[50%] bg-graphite/45 blur-xl" style={{ left: W / 2 + wcX * s - 0.24 * s, top: 0.1 * s, width: 0.48 * s, height: 0.55 * s, opacity: wallHung ? 0.45 : 0.85 }} />
                  <div className="absolute rounded-[50%] bg-graphite/30 blur-2xl" style={{ left: W / 2 + (vanityX - vanityW / 2) * s, top: 0.05 * s, width: vanityW * s, height: 0.5 * s }} />
                </div>

                {/* Ceiling */}
                <div
                  style={plane({ left: -W / 2, top: -L - H, width: W, height: L, transformOrigin: "50% 100%", transform: `translateY(0px) translateZ(${F}px) rotateX(90deg)`, background: "linear-gradient(to bottom, #e9e4da, #f6f3ec)" })}
                />

                {/* Back wall */}
                <Wall style={plane({ left: -W / 2, top: -H, width: W, height: H, transform: `translateZ(${-D}px)` })} tile={wallStyle} tiledPx={wallH * s} shade="radial-gradient(ellipse at 50% 15%, rgba(255,255,255,0.18), rgba(37,37,34,0.12) 80%)" />
                {/* Side walls */}
                <Wall
                  style={plane({ left: -W / 2, top: -H, width: L, height: H, transformOrigin: "0 50%", transform: `translateZ(${-D}px) rotateY(-90deg)` })}
                  tile={wallStyle}
                  tiledPx={wallH * s}
                  shade="linear-gradient(to right, rgba(37,37,34,0.22), rgba(37,37,34,0.42))"
                />
                <Wall
                  style={plane({ left: W / 2, top: -H, width: L, height: H, transformOrigin: "0 50%", transform: `translateZ(${-D}px) rotateY(-90deg)` })}
                  tile={wallStyle}
                  tiledPx={wallH * s}
                  shade="linear-gradient(to right, rgba(37,37,34,0.14), rgba(37,37,34,0.34))"
                />

                {/* Mirror above the vanity */}
                <div
                  style={plane({
                    left: (vanityX - 0.3) * s,
                    top: -(VANITY_TOP_M + 0.35 + 0.8) * s,
                    width: 0.6 * s,
                    height: 0.8 * s,
                    transform: `translateZ(${-D + 2}px)`,
                    borderRadius: 0.3 * s,
                    background: "linear-gradient(160deg, rgba(250,249,246,0.75), rgba(166,155,141,0.55) 55%, rgba(250,249,246,0.6))",
                    boxShadow: "0 0 0 6px #c47e55, 0 18px 40px -12px rgba(0,0,0,0.45)",
                  })}
                />

                {/* Vanity: floating slab with a top */}
                <div
                  style={plane({
                    left: (vanityX - vanityW / 2) * s,
                    top: -VANITY_TOP_M * s,
                    width: vanityW * s,
                    height: 0.16 * s,
                    transform: `translateZ(${-D + 0.5 * s}px)`,
                    background: "linear-gradient(to bottom, #8a7a64, #6f6151)",
                    boxShadow: "0 22px 30px -18px rgba(0,0,0,0.6)",
                  })}
                />
                <div
                  style={plane({
                    left: (vanityX - vanityW / 2) * s,
                    top: -VANITY_TOP_M * s - 0.5 * s,
                    width: vanityW * s,
                    height: 0.5 * s,
                    transformOrigin: "50% 100%",
                    transform: `translateZ(${-D + 0.5 * s}px) rotateX(90deg)`,
                    background: "#9c8b73",
                  })}
                />

                {/* Fixtures */}
                <FixtureImg img={mixerSel.img} style={billboard(mixerSel.img, mixerH, vanityX + 0.02, VANITY_TOP_M, 0.08)} />
                <FixtureImg img={basinSel.img} style={billboard(basinSel.img, basinH, vanityX, VANITY_TOP_M - 0.02, 0.27)} />
                <FixtureImg img={wcSel.img} style={billboard(wcSel.img, wcH, wcX, wcLift, 0.3)} />
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2 sm:inset-x-4 sm:bottom-4">
            <span className="glass-dark rounded-full px-3 py-1.5 caption-4 uppercase tracking-[0.14em] text-chalk">
              {size.label} · real tile scale
            </span>
            <span className="glass-dark hidden rounded-full px-3 py-1.5 caption-5 text-chalk/80 sm:inline">
              Preview. Colours vary on screen, see the tiles in the showroom.
            </span>
          </div>
        </div>
      </div>

      <div className={compact ? "" : "lg:col-span-4"}>
        <div className="flex flex-col gap-6 rounded-3xl bg-chalk p-5 ring-1 ring-line/70 sm:p-6">
          <div role="tablist" aria-label="What to change" className="grid grid-cols-3 gap-1 rounded-full bg-stone/50 p-1">
            {(["floor", "walls", "fittings"] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`min-h-10 rounded-full caption-3 uppercase tracking-[0.14em] transition-colors duration-300 ease-soft ${
                  tab === t ? "bg-graphite text-chalk" : "text-graphite hover:bg-chalk/70"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "floor" && <TilePicker label="Floor tile" tiles={tiles} value={floor} onChange={setFloor} />}

          {tab === "walls" && (
            <>
              <TilePicker label="Wall tile" tiles={tiles} value={wall} onChange={setWall} />
              <Segmented label="Tile the walls to" options={WALL_HEIGHTS.map((h) => ({ id: String(h.id), label: h.label }))} value={String(wallH)} onChange={(v) => setWallH(Number(v))} />
              <Segmented
                label="Layout"
                options={[
                  { id: "stacked", label: "Stacked" },
                  { id: "brick", label: "Brick" },
                ]}
                value={layout}
                onChange={(v) => setLayout(v as WallLayout)}
              />
            </>
          )}

          {tab === "fittings" && (
            <>
              <FixturePicker label="WC" items={fixtures.wc} value={wc} onChange={setWc} />
              <FixturePicker label="Basin" items={fixtures.basin} value={basin} onChange={setBasin} />
              <FixturePicker label="Basin mixer" items={fixtures.mixer} value={mixer} onChange={setMixer} />
            </>
          )}

          <Segmented label="Room size" options={SIZES.map((x) => ({ id: x.id, label: x.label }))} value={sizeId} onChange={setSizeId} />

          <dl className="grid grid-cols-2 gap-3 border-t border-line pt-5">
            <div>
              <dt className="caption-5 text-ink-soft">Floor tiles</dt>
              <dd className="heading-4 tabular-nums">{floorTiles}</dd>
              <dd className="caption-5 text-ink-soft">{floorArea({ widthM: size.w, depthM: size.d }).toFixed(1)} m²</dd>
            </div>
            <div>
              <dt className="caption-5 text-ink-soft">Wall tiles</dt>
              <dd className="heading-4 tabular-nums">{wallTiles}</dd>
              <dd className="caption-5 text-ink-soft">{wallM2.toFixed(1)} m², less a door</dd>
            </div>
            <p className="col-span-2 caption-5 text-ink-soft">Estimates include 10% wastage. The showroom confirms box counts.</p>
          </dl>

          <a
            href={quickWhatsappUrl(message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-olive px-6 button-sm uppercase tracking-[0.14em] text-chalk transition-colors duration-300 ease-soft hover:bg-graphite active:scale-[0.98]"
          >
            <WhatsAppIcon className="size-4" />
            Send this bathroom
          </a>
        </div>
      </div>
    </div>
  );
}

function Wall({ style, tile, tiledPx, shade }: { style: CSSProperties; tile: CSSProperties; tiledPx: number; shade: string }) {
  return (
    <div style={{ ...style, background: "#ede8df" }}>
      {/* Tiles from the floor up; painted wall above */}
      <div className="absolute inset-x-0 bottom-0" style={{ ...tile, height: tiledPx }} />
      <div className="absolute inset-0" style={{ background: shade }} />
    </div>
  );
}

function FixtureImg({ img, style }: { img: FixtureImage; style: CSSProperties }) {
  return (
    <div style={style}>
      <Image src={img.src} alt="" width={img.w} height={img.h} className="size-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.25)]" />
    </div>
  );
}

function TilePicker({ label, tiles, value, onChange }: { label: string; tiles: Product[]; value: Product; onChange: (p: Product) => void }) {
  return (
    <fieldset>
      <legend className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{label}</legend>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {tiles.map((t) => (
          <button
            key={t.slug}
            type="button"
            onClick={() => onChange(t)}
            aria-pressed={value.slug === t.slug}
            title={t.name}
            aria-label={`${t.name}${t.size ? `, ${formatSize(t.size)}` : ""}`}
            className={`relative aspect-square overflow-hidden rounded-full ring-offset-2 ring-offset-chalk transition-[box-shadow,transform] duration-300 ease-soft active:scale-95 ${
              value.slug === t.slug ? "ring-2 ring-graphite" : "ring-1 ring-line hover:scale-105"
            }`}
          >
            <Image src={imageUrl(t.image, 160)} alt="" fill sizes="64px" className="object-cover" />
          </button>
        ))}
      </div>
      <p className="mt-3 body-5 text-graphite">
        {value.name}
        <span className="text-ink-soft">{value.size ? ` · ${formatSize(value.size)}` : ""}</span>
      </p>
    </fieldset>
  );
}

function FixturePicker({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: { img: FixtureImage; f: Fitting }[];
  value: number;
  onChange: (i: number) => void;
}) {
  const sel = items[value];
  return (
    <fieldset>
      <legend className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{label}</legend>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {items.map((x, i) => (
          <button
            key={x.f.id}
            type="button"
            onClick={() => onChange(i)}
            aria-pressed={value === i}
            aria-label={`${sanitarywareBrand} ${fittingTitle(x.f)}`}
            title={fittingTitle(x.f)}
            className={`relative aspect-square overflow-hidden rounded-xl bg-white p-1.5 transition-[box-shadow,transform] duration-300 ease-soft active:scale-95 ${
              value === i ? "ring-2 ring-graphite" : "ring-1 ring-line hover:ring-taupe"
            }`}
          >
            <Image src={x.img.src} alt="" width={x.img.w} height={x.img.h} className="size-full object-contain" />
          </button>
        ))}
      </div>
      <p className="mt-2 body-6 text-graphite">
        {sanitarywareBrand} {fittingTitle(sel.f)} <span className="font-mono caption-5 text-ink-soft">{sel.f.code}</span>
      </p>
    </fieldset>
  );
}

function Segmented({ label, options, value, onChange }: { label: string; options: { id: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset>
      <legend className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-pressed={value === o.id}
            className={`min-h-9 rounded-full px-3.5 caption-3 uppercase tracking-[0.12em] transition-colors duration-300 ease-soft active:scale-[0.98] ${
              value === o.id ? "bg-graphite text-chalk" : "bg-ivory text-graphite ring-1 ring-line hover:ring-graphite"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
