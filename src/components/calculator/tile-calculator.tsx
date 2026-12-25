"use client";

import { RotateCcw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { useEnquiry } from "@/components/enquiry/enquiry-provider";
import { inputClass } from "@/components/forms/field";
import { buttonClass } from "@/components/ui/button";
import { PendingNote } from "@/components/ui/badges";
import { collectionName, finishName } from "@/data/categories";
import { calculateTiles, UNIT_LABELS, validateTileInput, type LengthUnit } from "@/lib/calculations/tiles";
import { formatNumber, formatSize } from "@/lib/format";
import type { Product } from "@/types/product";

const UNITS: LengthUnit[] = ["ft", "m", "cm", "mm"];
const PRESETS = [
  { l: 600, w: 600 },
  { l: 1200, w: 600 },
  { l: 1600, w: 800 },
  { l: 600, w: 300 },
  { l: 1200, w: 200 },
  { l: 800, w: 800 },
];

type Values = {
  roomLength: string;
  roomWidth: string;
  roomUnit: LengthUnit;
  tileLength: string;
  tileWidth: string;
  tileUnit: LengthUnit;
  wastage: string;
  surface: string;
};

const DEFAULTS: Values = {
  roomLength: "12",
  roomWidth: "10",
  roomUnit: "ft",
  tileLength: "1200",
  tileWidth: "600",
  tileUnit: "mm",
  wastage: "10",
  surface: "",
};

function parse(v: string): number {
  const n = Number(v.replace(/,/g, "").trim());
  return v.trim() === "" ? NaN : n;
}

export function TileCalculator({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const { openEnquiry } = useEnquiry();

  const [values, setValues] = useState<Values>(() => {
    const v = { ...DEFAULTS };
    const surface = products.find((p) => p.slug === params.get("surface"));
    const tile = params.get("tile")?.match(/^(\d{2,4})x(\d{2,4})$/);
    if (surface) v.surface = surface.slug;
    if (tile) {
      v.tileLength = tile[1];
      v.tileWidth = tile[2];
      v.tileUnit = "mm";
    } else if (surface?.size) {
      v.tileLength = String(surface.size.lengthMm);
      v.tileWidth = String(surface.size.widthMm);
      v.tileUnit = "mm";
    }
    return v;
  });

  const set = (patch: Partial<Values>) => setValues((v) => ({ ...v, ...patch }));

  const input = {
    roomLength: parse(values.roomLength),
    roomWidth: parse(values.roomWidth),
    roomUnit: values.roomUnit,
    tileLength: parse(values.tileLength),
    tileWidth: parse(values.tileWidth),
    tileUnit: values.tileUnit,
    wastagePercent: parse(values.wastage),
  };
  const error = validateTileInput(input);
  // Cheap arithmetic, so it is simply recomputed on every render
  const result = error ? null : calculateTiles(input);

  const surface = products.find((p) => p.slug === values.surface);

  const requestQuote = () => {
    if (!result) return;
    openEnquiry({
      kind: "quotation",
      quantity: {
        roomArea: `${formatNumber(result.roomAreaFt2, 1)} sq ft (${formatNumber(result.roomAreaM2, 2)} m²)`,
        tileSize: `${values.tileLength} × ${values.tileWidth} ${values.tileUnit}`,
        wastagePercent: input.wastagePercent,
        estimatedTiles: result.estimatedTiles,
        productName: surface?.name,
      },
      productSlug: surface?.slug,
    });
  };

  const unitSelect = (value: LengthUnit, onChange: (u: LengthUnit) => void, label: string) => (
    <label className="flex flex-col gap-2">
      <span className="title-4">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as LengthUnit)} className={inputClass(false)}>
        {UNITS.map((u) => (
          <option key={u} value={u}>
            {UNIT_LABELS[u]}
          </option>
        ))}
      </select>
    </label>
  );

  const numberField = (key: keyof Values, label: string, suffix: string) => (
    <label className="flex flex-col gap-2">
      <span className="title-4">{label}</span>
      <span className="relative">
        <input
          inputMode="decimal"
          value={values[key]}
          onChange={(e) => set({ [key]: e.target.value } as Partial<Values>)}
          className={`${inputClass(false)} pr-12`}
          aria-describedby={error ? "calc-error" : undefined}
        />
        <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 caption-4 text-ink-soft">
          {suffix}
        </span>
      </span>
    </label>
  );

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <form className="flex flex-col gap-12 lg:col-span-7" onSubmit={(e) => e.preventDefault()} noValidate>
        <fieldset>
          <legend className="eyebrow text-olive">01 · Room</legend>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {numberField("roomLength", "Length", values.roomUnit)}
            {numberField("roomWidth", "Width", values.roomUnit)}
            {unitSelect(values.roomUnit, (u) => set({ roomUnit: u }), "Unit")}
          </div>
        </fieldset>

        <fieldset>
          <legend className="eyebrow text-olive">02 · Tile</legend>
          <div className="mt-6 flex flex-col gap-6">
            <label className="flex flex-col gap-2">
              <span className="title-4">Surface (optional)</span>
              <select
                value={values.surface}
                onChange={(e) => {
                  const p = products.find((x) => x.slug === e.target.value);
                  set({
                    surface: e.target.value,
                    ...(p?.size ? { tileLength: String(p.size.lengthMm), tileWidth: String(p.size.widthMm), tileUnit: "mm" as const } : {}),
                  });
                }}
                className={inputClass(false)}
              >
                <option value="">No specific surface</option>
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                    {p.size ? ` · ${formatSize(p.size)}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <div role="group" aria-label="Common tile sizes" className="flex flex-wrap gap-2">
              {PRESETS.map((s) => {
                const active = values.tileUnit === "mm" && values.tileLength === String(s.l) && values.tileWidth === String(s.w);
                return (
                  <button
                    key={`${s.l}x${s.w}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => set({ tileLength: String(s.l), tileWidth: String(s.w), tileUnit: "mm" })}
                    className={`min-h-11 border px-4 body-5 transition-colors duration-300 ease-soft ${
                      active ? "border-graphite bg-graphite text-chalk" : "border-line hover:border-graphite"
                    }`}
                  >
                    {s.l} × {s.w} mm
                  </button>
                );
              })}
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
              {numberField("tileLength", "Length", values.tileUnit)}
              {numberField("tileWidth", "Width", values.tileUnit)}
              {unitSelect(values.tileUnit, (u) => set({ tileUnit: u }), "Unit")}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="eyebrow text-olive">03 · Wastage allowance</legend>
          <div className="mt-6 flex flex-col gap-4">
            <div className="flex items-center gap-6">
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={Number.isFinite(input.wastagePercent) ? input.wastagePercent : 0}
                onChange={(e) => set({ wastage: e.target.value })}
                className="h-11 flex-1 accent-olive"
                aria-label="Wastage percentage"
              />
              <span className="relative w-28">
                <input
                  inputMode="decimal"
                  value={values.wastage}
                  onChange={(e) => set({ wastage: e.target.value })}
                  className={`${inputClass(false)} pr-8`}
                  aria-label="Wastage percentage value"
                />
                <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 caption-4 text-ink-soft">%</span>
              </span>
            </div>
            <p className="caption-5 text-ink-soft">
              As a rough guide, straight layouts in simple rooms often allow 5 to 10%. Diagonal, herringbone or rooms with many
              corners usually need more. Ask us for advice on your layout.
            </p>
          </div>
        </fieldset>

        <button type="button" onClick={() => setValues(DEFAULTS)} className="inline-flex min-h-11 w-fit items-center gap-2 body-5 text-ink-soft hover:text-graphite">
          <RotateCcw aria-hidden className="size-4" strokeWidth={1.5} /> Reset
        </button>
      </form>

      <aside aria-live="polite" className="lg:col-span-5">
        <div className="on-dark bg-graphite p-6 text-chalk md:p-8 lg:sticky lg:top-28">
          <p className="eyebrow text-stone">Estimate</p>
          {result ? (
            <>
              <p className="mt-6 font-serif text-8xl leading-none font-light">{result.estimatedTiles}</p>
              <p className="title-3 mt-2 text-chalk/85">
                tiles{surface ? ` of ${surface.name}` : ""}, including {formatNumber(input.wastagePercent, 1)}% wastage
              </p>
              <dl className="mt-8 border-t border-chalk/20">
                {[
                  ["Room area", `${formatNumber(result.roomAreaM2, 2)} m² · ${formatNumber(result.roomAreaFt2, 1)} sq ft`],
                  ["Tile area", `${formatNumber(result.tileAreaM2, 4)} m² · ${formatNumber(result.tileAreaFt2, 2)} sq ft`],
                  ["Tiles to cover the area", String(result.baseTiles)],
                  ["Recommended additional", `${result.additionalTiles} tiles`],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-chalk/20 py-4">
                    <dt className="body-6 text-chalk/70">{k}</dt>
                    <dd className="body-5">{v}</dd>
                  </div>
                ))}
              </dl>
              {surface && (
                <p className="caption-5 mt-4 text-chalk/60">
                  {surface.name} · {collectionName(surface.category)} · {finishName(surface.finish)}
                </p>
              )}
              <button type="button" onClick={requestQuote} className={buttonClass("light", "mt-8 w-full")}>
                <WhatsAppIcon className="size-4" /> Request a quotation
              </button>
            </>
          ) : (
            <div className="mt-6">
              <p className="heading-4">Check the measurements</p>
              <p id="calc-error" role="alert" className="body-6 mt-2 text-chalk/80">
                {error}
              </p>
            </div>
          )}
          <PendingNote className="mt-8 !text-chalk/60">
            This is an estimate. Actual quantities depend on layout, cutting, pattern matching, installation method and site
            conditions. Confirm with the showroom before ordering.
          </PendingNote>
        </div>
      </aside>
    </div>
  );
}
