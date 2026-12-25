"use client";

import { ImageUp } from "lucide-react";
import { useActionState, useState } from "react";
import { saveProduct, type FormState } from "@/app/admin/actions";
import { inputClass } from "@/components/forms/field";
import { buttonClass } from "@/components/ui/button";
import { collections, finishes, spaces } from "@/data/categories";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export type ProductFormValues = {
  id?: string;
  name: string;
  slug: string;
  category_id: string;
  collections: string[];
  appearance: string;
  finish: string;
  length_mm: string;
  width_mm: string;
  brand_id: string;
  reference_code: string;
  spaces: string[];
  usage: string;
  description: string;
  specifications: string;
  image_url: string;
  room_image_url: string;
  featured: boolean;
  published: boolean;
  sort_order: string;
};

export const emptyProduct: ProductFormValues = {
  name: "",
  slug: "",
  category_id: "",
  collections: [],
  appearance: "",
  finish: "",
  length_mm: "",
  width_mm: "",
  brand_id: "",
  reference_code: "",
  spaces: [],
  usage: "",
  description: "",
  specifications: "",
  image_url: "",
  room_image_url: "",
  featured: false,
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

function ImageField({ name, label, value, onChange, error }: { name: string; label: string; value: string; onChange: (v: string) => void; error?: string }) {
  const [status, setStatus] = useState<string | null>(null);
  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) return setStatus("Use a JPG, PNG, WebP or AVIF image.");
    if (file.size > 10 * 1024 * 1024) return setStatus("Images must be under 10 MB.");
    const supabase = createBrowserSupabase();
    if (!supabase) return setStatus("Uploads need Supabase to be configured.");
    setStatus("Uploading…");
    const path = `products/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    const { error: upErr } = await supabase.storage.from("surfaces").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (upErr) return setStatus(`Upload failed: ${upErr.message}`);
    onChange(supabase.storage.from("surfaces").getPublicUrl(path).data.publicUrl);
    setStatus("Uploaded.");
  };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="title-4">
        {label}
      </label>
      <div className="flex gap-2">
        <input id={name} name={name} value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://" className={inputClass(!!error)} />
        <label className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border border-line px-4 button-sm hover:border-graphite">
          <ImageUp aria-hidden className="size-4" strokeWidth={1.5} /> Upload
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
        </label>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value.startsWith("https://") && <img src={value} alt="" className="mt-2 h-24 w-24 bg-stone object-cover" />}
      {(error || status) && (
        <p role={error ? "alert" : "status"} className={`caption-4 ${error ? "text-[#9a3b2f]" : "text-ink-soft"}`}>
          {error ?? status}
        </p>
      )}
    </div>
  );
}

export function ProductForm({ initial, brandOptions }: { initial: ProductFormValues; brandOptions: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, null);
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const err = state?.fieldErrors ?? {};
  const set = (patch: Partial<ProductFormValues>) => setV((x) => ({ ...x, ...patch }));
  const toggle = (key: "collections" | "spaces", id: string) =>
    set({ [key]: v[key].includes(id) ? v[key].filter((x) => x !== id) : [...v[key], id] } as Partial<ProductFormValues>);

  const text = (name: keyof ProductFormValues, label: string, hint?: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="title-4">
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={v[name] as string}
        onChange={(e) => set({ [name]: e.target.value } as Partial<ProductFormValues>)}
        className={inputClass(!!err[name])}
        aria-invalid={!!err[name]}
        {...props}
      />
      {err[name] ? (
        <p role="alert" className="caption-4 text-[#9a3b2f]">
          {err[name]}
        </p>
      ) : (
        hint && <p className="caption-5 text-ink-soft">{hint}</p>
      )}
    </div>
  );

  return (
    <form action={action} className="grid gap-12 lg:grid-cols-12" noValidate>
      {v.id && <input type="hidden" name="id" value={v.id} />}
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
              onChange={(e) => set({ name: e.target.value, ...(slugTouched ? {} : { slug: slugify(e.target.value) }) })}
              className={inputClass(!!err.name)}
              required
            />
            {err.name && <p role="alert" className="caption-4 text-[#9a3b2f]">{err.name}</p>}
          </div>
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
                set({ slug: e.target.value });
              }}
              className={inputClass(!!err.slug)}
            />
            <p className={`caption-${err.slug ? "4 text-[#9a3b2f]" : "5 text-ink-soft"}`}>{err.slug ?? `/collections/${v.slug || "…"}`}</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="category_id" className="title-4">
              Primary collection
            </label>
            <select id="category_id" name="category_id" value={v.category_id} onChange={(e) => set({ category_id: e.target.value })} className={inputClass(!!err.category_id)}>
              <option value="">Choose</option>
              {collections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {err.category_id && <p role="alert" className="caption-4 text-[#9a3b2f]">{err.category_id}</p>}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="finish" className="title-4">
              Finish
            </label>
            <select id="finish" name="finish" value={v.finish} onChange={(e) => set({ finish: e.target.value })} className={inputClass(!!err.finish)}>
              <option value="">Choose</option>
              {finishes.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            {err.finish && <p role="alert" className="caption-4 text-[#9a3b2f]">{err.finish}</p>}
          </div>
        </div>

        <fieldset>
          <legend className="title-4">Also appears in</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {collections.map((c) => (
              <label key={c.id} className="flex min-h-11 items-center gap-2 body-6">
                <input type="checkbox" name="collections" value={c.id} checked={v.collections.includes(c.id)} onChange={() => toggle("collections", c.id)} className="size-4 accent-olive" />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="title-4">Suitable spaces</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {spaces.map((s) => (
              <label key={s.id} className="flex min-h-11 items-center gap-2 body-6">
                <input type="checkbox" name="spaces" value={s.id} checked={v.spaces.includes(s.id)} onChange={() => toggle("spaces", s.id)} className="size-4 accent-olive" />
                {s.name}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-6 md:grid-cols-3">
          {text("length_mm", "Length (mm)", undefined, { inputMode: "numeric" })}
          {text("width_mm", "Width (mm)", undefined, { inputMode: "numeric" })}
          {text("reference_code", "Reference code", "From the showroom or manufacturer")}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {text("appearance", "Appearance", "For example: White marble with grey veining")}
          {text("usage", "Suggested use", "For example: Floors and walls")}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="description" className="title-4">
            Description
          </label>
          <textarea id="description" name="description" rows={4} value={v.description} onChange={(e) => set({ description: e.target.value })} className={inputClass(!!err.description)} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="specifications" className="title-4">
            Verified specifications
          </label>
          <textarea
            id="specifications"
            name="specifications"
            rows={4}
            value={v.specifications}
            onChange={(e) => set({ specifications: e.target.value })}
            placeholder={"Thickness: 9 mm\nWater absorption: below 0.5%"}
            className={inputClass(!!err.specifications)}
          />
          <p className={`caption-${err.specifications ? "4 text-[#9a3b2f]" : "5 text-ink-soft"}`}>
            {err.specifications ?? "One per line as Label: value. Only add figures confirmed by the manufacturer's data sheet."}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ImageField name="image_url" label="Close up image" value={v.image_url} onChange={(x) => set({ image_url: x })} error={err.image_url} />
          <ImageField name="room_image_url" label="Room image (optional)" value={v.room_image_url} onChange={(x) => set({ room_image_url: x })} error={err.room_image_url} />
        </div>
      </div>

      <aside className="lg:col-span-4">
        <div className="flex flex-col gap-6 bg-chalk p-6 lg:sticky lg:top-28">
          <div className="flex flex-col gap-2">
            <label htmlFor="brand_id" className="title-4">
              Brand
            </label>
            <select id="brand_id" name="brand_id" value={v.brand_id} onChange={(e) => set({ brand_id: e.target.value })} className={inputClass(false)}>
              <option value="">Not specified</option>
              {brandOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <p className="caption-5 text-ink-soft">Only set a brand once confirmed for this product.</p>
          </div>
          {text("sort_order", "Sort order", "Lower numbers appear first", { inputMode: "numeric" })}
          <label className="flex min-h-11 items-center gap-3 body-5">
            <input type="checkbox" name="featured" checked={v.featured} onChange={(e) => set({ featured: e.target.checked })} className="size-4 accent-olive" />
            Feature on the homepage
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
