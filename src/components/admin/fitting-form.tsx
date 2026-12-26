"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useActionState, useState } from "react";
import { saveFitting, type FormState } from "@/app/admin/actions";
import { inputClass } from "@/components/forms/field";
import { buttonClass } from "@/components/ui/button";
import { fittingCategories, type FittingImage } from "@/lib/sanitaryware";
import { pickVariant } from "@/lib/storage/variants";
import { UploadButton } from "./image-upload";

export type FittingFormValues = {
  id?: string;
  name: string;
  slug: string;
  brand: string;
  category: string;
  series: string;
  code: string;
  also_available: string;
  description: string;
  specs: string;
  images: FittingImage[];
  trending: boolean;
  published: boolean;
  sort_order: string;
};

export const emptyFitting: FittingFormValues = {
  name: "",
  slug: "",
  brand: "Jaquar",
  category: "",
  series: "",
  code: "",
  also_available: "",
  description: "",
  specs: "",
  images: [],
  trending: false,
  published: false,
  sort_order: "0",
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

/** Basins, WCs, taps and showers are usually shot on white */
const CUTOUT_CATEGORIES = new Set(["basins", "wcs-bidets", "faucets", "showers"]);

export function FittingForm({ initial }: { initial: FittingFormValues }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveFitting, null);
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const err = state?.fieldErrors ?? {};
  const set = (patch: Partial<FittingFormValues>) => setV((x) => ({ ...x, ...patch }));

  const field = (name: keyof FittingFormValues, label: string, opts: { hint?: string; area?: number; placeholder?: string } = {}) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="title-4">
        {label}
      </label>
      {opts.area ? (
        <textarea
          id={name}
          name={name}
          rows={opts.area}
          value={String(v[name])}
          placeholder={opts.placeholder}
          onChange={(e) => set({ [name]: e.target.value } as Partial<FittingFormValues>)}
          className={inputClass(!!err[name])}
        />
      ) : (
        <input
          id={name}
          name={name}
          value={String(v[name])}
          placeholder={opts.placeholder}
          onChange={(e) => set({ [name]: e.target.value } as Partial<FittingFormValues>)}
          className={inputClass(!!err[name])}
        />
      )}
      {err[name] ? (
        <p role="alert" className="caption-4 text-[#9a3b2f]">
          {err[name]}
        </p>
      ) : (
        opts.hint && <p className="caption-5 text-ink-soft">{opts.hint}</p>
      )}
    </div>
  );

  const move = (i: number, d: -1 | 1) => {
    const imgs = [...v.images];
    const j = i + d;
    if (j < 0 || j >= imgs.length) return;
    [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
    set({ images: imgs });
  };

  return (
    <form action={action} className="grid gap-12 lg:grid-cols-12" noValidate>
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <input type="hidden" name="images" value={JSON.stringify(v.images)} />

      <div className="flex flex-col gap-8 lg:col-span-8">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="title-4">
              Name
            </label>
            <input
              id="name"
              name="name"
              value={v.name}
              placeholder="Wall Hung Basin"
              onChange={(e) => set({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(`${v.series} ${e.target.value} ${v.code}`) }) })}
              className={inputClass(!!err.name)}
            />
            {err.name && <p role="alert" className="caption-4 text-[#9a3b2f]">{err.name}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="code" className="title-4">
              Product code
            </label>
            <input
              id="code"
              name="code"
              value={v.code}
              placeholder="KUS-WHT-35801PM"
              onChange={(e) => set({ code: e.target.value.toUpperCase(), ...(slugTouched ? {} : { slug: slugify(`${v.series} ${v.name} ${e.target.value}`) }) })}
              className={`${inputClass(!!err.code)} font-mono`}
            />
            {err.code ? <p role="alert" className="caption-4 text-[#9a3b2f]">{err.code}</p> : <p className="caption-5 text-ink-soft">As printed in the brand catalogue. Customers search by it.</p>}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="category" className="title-4">
              Category
            </label>
            <select
              id="category"
              name="category"
              value={v.category}
              onChange={(e) => {
                const cutout = CUTOUT_CATEGORIES.has(e.target.value);
                set({ category: e.target.value, images: v.images.map((img) => ({ ...img, kind: cutout ? "cutout" : "photo" })) });
              }}
              className={inputClass(!!err.category)}
            >
              <option value="">Choose…</option>
              {fittingCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {err.category && <p role="alert" className="caption-4 text-[#9a3b2f]">{err.category}</p>}
          </div>
          {field("series", "Series", { placeholder: "Kubix Prime", hint: "Optional. Shown above the name." })}
          {field("brand", "Brand")}
          <div className="flex flex-col gap-2">
            <label htmlFor="slug" className="title-4">
              URL slug
            </label>
            <input
              id="slug"
              name="slug"
              value={v.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set({ slug: slugify(e.target.value) });
              }}
              className={inputClass(!!err.slug)}
            />
            {err.slug ? <p role="alert" className="caption-4 text-[#9a3b2f]">{err.slug}</p> : <p className="caption-5 text-ink-soft">/sanitaryware/{v.slug || "…"}</p>}
          </div>
        </div>

        {field("description", "Description", { area: 3, hint: "What it is and what comes with it. No prices: customers ask on WhatsApp." })}
        {field("specs", "Specifications", { area: 4, placeholder: "Size: 600 × 435 × 185 mm\nTrap: P trap, 180 mm", hint: 'One per line, as "Label: value". Only what the catalogue states.' })}
        {field("also_available", "Also available as", { area: 2, placeholder: "KUS-WHT-35801PMN, KUS-WHT-35803", hint: "Other codes for the same product, separated by commas." })}

        <fieldset>
          <legend className="title-4">Photos</legend>
          <p className="caption-5 mt-1 text-ink-soft">
            First photo is used on cards. Photos are resized in your browser and stored on Cloudflare R2. Up to 6.
          </p>
          <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {v.images.map((img, i) => (
              <li key={img.src} className="flex flex-col gap-2 border border-line p-2">
                <div className={`relative aspect-square ${img.kind === "cutout" ? "bg-white" : "bg-stone"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pickVariant(img.src, 480)} alt="" className={`absolute inset-0 size-full ${img.kind === "cutout" ? "object-contain p-2" : "object-cover"}`} />
                  {i === 0 && <span className="absolute top-1 left-1 bg-graphite px-1.5 py-0.5 caption-5 text-chalk">Main</span>}
                </div>
                <label className="flex items-center gap-2 caption-4">
                  <input
                    type="checkbox"
                    checked={img.kind === "cutout"}
                    onChange={(e) => set({ images: v.images.map((x, j) => (j === i ? { ...x, kind: e.target.checked ? "cutout" : "photo" } : x)) })}
                    className="size-4 accent-olive"
                  />
                  White background
                </label>
                <div className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier" className="grid size-9 place-items-center border border-line disabled:opacity-30">
                    <ArrowUp aria-hidden className="size-4 -rotate-90" strokeWidth={1.5} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === v.images.length - 1} aria-label="Move later" className="grid size-9 place-items-center border border-line disabled:opacity-30">
                    <ArrowDown aria-hidden className="size-4 -rotate-90" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => set({ images: v.images.filter((_, j) => j !== i) })}
                    aria-label="Remove photo"
                    className="ml-auto grid size-9 place-items-center border border-line text-[#9a3b2f]"
                  >
                    <X aria-hidden className="size-4" strokeWidth={1.5} />
                  </button>
                </div>
              </li>
            ))}
            {v.images.length < 6 && (
              <li className="flex aspect-square items-center justify-center border border-dashed border-line p-4 sm:aspect-auto sm:min-h-48">
                <UploadButton
                  folder="fittings"
                  label="Add photo"
                  onUploaded={(img) =>
                    setV((x) => ({ ...x, images: [...x.images, { ...img, kind: CUTOUT_CATEGORIES.has(x.category) ? "cutout" : "photo" }] }))
                  }
                />
              </li>
            )}
          </ul>
          {err.images && (
            <p role="alert" className="caption-4 mt-2 text-[#9a3b2f]">
              {err.images}
            </p>
          )}
        </fieldset>
      </div>

      <aside className="lg:col-span-4">
        <div className="flex flex-col gap-6 bg-chalk p-6 lg:sticky lg:top-36">
          {field("sort_order", "Sort order", { hint: "Lower numbers appear first" })}
          <label className="flex min-h-11 items-center gap-3 body-5">
            <input type="checkbox" name="trending" checked={v.trending} onChange={(e) => set({ trending: e.target.checked })} className="size-4 accent-olive" />
            Show in Trending products
          </label>
          <label className="flex min-h-11 items-center gap-3 body-5">
            <input type="checkbox" name="published" checked={v.published} onChange={(e) => set({ published: e.target.checked })} className="size-4 accent-olive" />
            Published on the website
          </label>
          <button type="submit" disabled={pending} className={buttonClass("solid", "w-full")}>
            {pending ? "Saving…" : v.id ? "Save changes" : "Create product"}
          </button>
          {state && (
            <p role={state.ok ? "status" : "alert"} className={`body-6 ${state.ok ? "text-olive" : "text-[#9a3b2f]"}`}>
              {state.message}
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
