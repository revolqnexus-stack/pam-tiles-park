"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/products/product-card";
import { Sheet } from "@/components/ui/sheet";
import { brands } from "@/data/brands";
import { collections, finishes, spaces } from "@/data/categories";
import { colours, hasColour, type ColourId } from "@/data/colours";
import { formatSize, sizeKey } from "@/lib/format";
import type { CollectionId, FinishId, Product, SpaceId } from "@/types/product";

type Sort = "featured" | "name-asc" | "name-desc" | "size-desc" | "size-asc";

const SORTS: { id: Sort; label: string }[] = [
  { id: "featured", label: "Featured" },
  { id: "name-asc", label: "Name, A to Z" },
  { id: "name-desc", label: "Name, Z to A" },
  { id: "size-desc", label: "Size, largest first" },
  { id: "size-asc", label: "Size, smallest first" },
];

type Surface = "floor" | "wall";

const SURFACES: { id: Surface; label: string }[] = [
  { id: "floor", label: "Floor tiles" },
  { id: "wall", label: "Wall tiles" },
];

/** Floor or wall use, read from the product's suggested use ("Floors and walls") */
const usedOn = (p: Product, s: Surface) => (s === "floor" ? /floor|terrace|driveway|parking|path|balcon/i : /wall|cladding|elevation|fireplace/i).test(p.usage);

type Filters = {
  q: string;
  surface: Surface | null;
  colour: ColourId | null;
  category: CollectionId | null;
  space: SpaceId | null;
  finish: FinishId[];
  size: string[];
  brand: string[];
  sort: Sort;
};

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

function readFilters(params: URLSearchParams): Filters {
  const category = params.get("category");
  const space = params.get("space");
  const sort = params.get("sort") as Sort | null;
  return {
    q: params.get("q") ?? "",
    surface: SURFACES.some((x) => x.id === params.get("surface")) ? (params.get("surface") as Surface) : null,
    colour: colours.some((c) => c.id === params.get("colour")) ? (params.get("colour") as ColourId) : null,
    category: collections.some((c) => c.id === category) ? (category as CollectionId) : null,
    space: spaces.some((s) => s.id === space) ? (space as SpaceId) : null,
    finish: list(params.get("finish")).filter((f): f is FinishId => finishes.some((x) => x.id === f)),
    size: list(params.get("size")),
    brand: list(params.get("brand")),
    sort: SORTS.some((s) => s.id === sort) ? (sort as Sort) : "featured",
  };
}

// Query string this component last wrote, so its own URL updates are not
// mistaken for navigation (which would reset in progress typing).
let lastWritten: string | null = null;

function writeFilters(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.surface) p.set("surface", f.surface);
  if (f.colour) p.set("colour", f.colour);
  if (f.category) p.set("category", f.category);
  if (f.space) p.set("space", f.space);
  if (f.finish.length) p.set("finish", f.finish.join(","));
  if (f.size.length) p.set("size", f.size.join(","));
  if (f.brand.length) p.set("brand", f.brand.join(","));
  if (f.sort !== "featured") p.set("sort", f.sort);
  const qs = p.toString();
  if (qs === new URLSearchParams(window.location.search).toString()) return;
  lastWritten = qs;
  window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
}

const area = (p: Product) => (p.size ? p.size.lengthMm * p.size.widthMm : 0);

export function CatalogueBrowser({ products }: { products: Product[] }) {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => readFilters(new URLSearchParams(params.toString())));
  const [sheetOpen, setSheetOpen] = useState(false);

  // Follow links that change the query while already on this page (e.g. footer links)
  const paramString = params.toString();
  const [lastParams, setLastParams] = useState(paramString);
  if (paramString !== lastParams) {
    setLastParams(paramString);
    if (paramString !== lastWritten) setFilters(readFilters(new URLSearchParams(paramString)));
  }

  useEffect(() => {
    const t = setTimeout(() => writeFilters(filters), 250);
    return () => clearTimeout(t);
  }, [filters]);

  const update = (patch: Partial<Filters>) => setFilters((f) => ({ ...f, ...patch }));
  const toggleIn = <T extends string>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const sizeOptions = useMemo(() => {
    const map = new Map<string, { key: string; label: string; area: number }>();
    products.forEach((p) => p.size && map.set(sizeKey(p.size), { key: sizeKey(p.size), label: formatSize(p.size), area: area(p) }));
    return [...map.values()].sort((a, b) => a.area - b.area);
  }, [products]);

  const brandOptions = useMemo(() => brands.filter((b) => products.some((p) => p.brandId === b.id)), [products]);

  const results = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const matched = products.filter((p) => {
      if (filters.surface && !usedOn(p, filters.surface)) return false;
      if (filters.colour && !hasColour(p, filters.colour)) return false;
      if (filters.category && !p.collections.includes(filters.category)) return false;
      if (filters.space && !p.spaces.includes(filters.space)) return false;
      if (filters.finish.length && !filters.finish.includes(p.finish)) return false;
      if (filters.size.length && !filters.size.includes(sizeKey(p.size))) return false;
      if (filters.brand.length && (!p.brandId || !filters.brand.includes(p.brandId))) return false;
      if (q) {
        const haystack = [
          p.name,
          p.appearance,
          p.usage,
          p.description,
          p.referenceCode ?? "",
          p.finish,
          ...p.collections.map((c) => collections.find((x) => x.id === c)?.name ?? c),
          ...p.spaces.map((s) => spaces.find((x) => x.id === s)?.name ?? s),
          p.size ? `${p.size.lengthMm}x${p.size.widthMm} ${p.size.lengthMm} ${p.size.widthMm}` : "",
        ]
          .join(" ")
          .toLowerCase();
        if (!q.split(/\s+/).every((term) => haystack.includes(term))) return false;
      }
      return true;
    });
    const sorted = [...matched];
    switch (filters.sort) {
      case "name-asc":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "size-desc":
        sorted.sort((a, b) => area(b) - area(a));
        break;
      case "size-asc":
        sorted.sort((a, b) => area(a) - area(b));
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, filters]);

  const activeCount =
    (filters.surface ? 1 : 0) +
    (filters.colour ? 1 : 0) +
    (filters.category ? 1 : 0) + (filters.space ? 1 : 0) + filters.finish.length + filters.size.length + filters.brand.length;

  const clearAll = () => setFilters((f) => ({ ...f, q: "", surface: null, colour: null, category: null, space: null, finish: [], size: [], brand: [] }));

  const chips: { label: string; remove: () => void }[] = [
    ...(filters.surface ? [{ label: SURFACES.find((x) => x.id === filters.surface)!.label, remove: () => update({ surface: null }) }] : []),
    ...(filters.colour ? [{ label: colours.find((x) => x.id === filters.colour)!.name, remove: () => update({ colour: null }) }] : []),
    ...(filters.category ? [{ label: collections.find((c) => c.id === filters.category)!.name, remove: () => update({ category: null }) }] : []),
    ...(filters.space ? [{ label: spaces.find((s) => s.id === filters.space)!.name, remove: () => update({ space: null }) }] : []),
    ...filters.finish.map((f) => ({ label: finishes.find((x) => x.id === f)!.name, remove: () => update({ finish: filters.finish.filter((x) => x !== f) }) })),
    ...filters.size.map((s) => ({ label: sizeOptions.find((x) => x.key === s)?.label ?? s, remove: () => update({ size: filters.size.filter((x) => x !== s) }) })),
    ...filters.brand.map((b) => ({ label: brands.find((x) => x.id === b)?.name ?? b, remove: () => update({ brand: filters.brand.filter((x) => x !== b) }) })),
  ];

  const filterPanel = (
    <div className="flex flex-col gap-12">
      <FilterGroup title="Use">
        <RadioList
          name="surface"
          value={filters.surface}
          onChange={(v) => update({ surface: v as Surface | null })}
          options={SURFACES.map((x) => ({ id: x.id, label: x.label, count: products.filter((p) => usedOn(p, x.id)).length }))}
        />
      </FilterGroup>
      <FilterGroup title="Colour">
        <RadioList
          name="colour"
          value={filters.colour}
          onChange={(v) => update({ colour: v as ColourId | null })}
          options={colours.map((c) => ({ id: c.id, label: c.name, count: products.filter((p) => hasColour(p, c.id)).length }))}
        />
      </FilterGroup>
      <FilterGroup title="Collection">
        <RadioList
          name="category"
          value={filters.category}
          onChange={(v) => update({ category: v as CollectionId | null })}
          options={collections.map((c) => ({ id: c.id, label: c.name, count: products.filter((p) => p.collections.includes(c.id)).length }))}
        />
      </FilterGroup>
      <FilterGroup title="Space">
        <RadioList
          name="space"
          value={filters.space}
          onChange={(v) => update({ space: v as SpaceId | null })}
          options={spaces.map((s) => ({ id: s.id, label: s.name, count: products.filter((p) => p.spaces.includes(s.id)).length }))}
        />
      </FilterGroup>
      <FilterGroup title="Finish">
        <CheckList
          values={filters.finish}
          onToggle={(v) => update({ finish: toggleIn(filters.finish, v as FinishId) })}
          options={finishes.map((f) => ({ id: f.id, label: f.name, count: products.filter((p) => p.finish === f.id).length }))}
        />
      </FilterGroup>
      <FilterGroup title="Size">
        <CheckList
          values={filters.size}
          onToggle={(v) => update({ size: toggleIn(filters.size, v) })}
          options={sizeOptions.map((s) => ({ id: s.key, label: s.label, count: products.filter((p) => sizeKey(p.size) === s.key).length }))}
        />
      </FilterGroup>
      <FilterGroup title="Brand">
        {brandOptions.length > 0 ? (
          <CheckList
            values={filters.brand}
            onToggle={(v) => update({ brand: toggleIn(filters.brand, v) })}
            options={brandOptions.map((b) => ({ id: b.id, label: b.name, count: products.filter((p) => p.brandId === b.id).length }))}
          />
        ) : (
          <p className="body-6 text-ink-soft">
            Brand details are added as each product is confirmed with the showroom. Ask us about specific brands on WhatsApp.
          </p>
        )}
      </FilterGroup>
    </div>
  );

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <aside aria-label="Filters" className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-36 max-h-[calc(100dvh-10rem)] overflow-y-auto pr-4 pb-12 scrollbar-none">{filterPanel}</div>
      </aside>

      <div className="lg:col-span-9">
        <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search surfaces</span>
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-ink-soft" strokeWidth={1.5} />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => update({ q: e.target.value })}
              placeholder="Search by name, look, size or room"
              className="min-h-11 w-full bg-transparent py-2 pr-4 pl-8 body-3 placeholder:text-taupe focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 border border-line px-4 button-sm uppercase tracking-[0.14em] hover:border-graphite sm:flex-none lg:hidden"
            >
              <SlidersHorizontal aria-hidden className="size-4" strokeWidth={1.5} />
              Filters{activeCount ? ` (${activeCount})` : ""}
            </button>
            <label className="relative flex-1 sm:flex-none">
              <span className="sr-only">Sort by</span>
              <select
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value as Sort })}
                className="min-h-11 w-full appearance-none border border-line bg-transparent py-2 pr-10 pl-4 body-5 hover:border-graphite focus:outline-none sm:w-56"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 caption-4">▾</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 py-6">
          <p className="body-5 mr-4 text-ink-soft" aria-live="polite">
            {results.length} {results.length === 1 ? "surface" : "surfaces"}
          </p>
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={c.remove}
              className="inline-flex min-h-8 items-center gap-2 bg-stone/60 px-3 py-1 caption-4 transition-colors duration-300 ease-soft hover:bg-stone"
              aria-label={`Remove filter ${c.label}`}
            >
              {c.label}
              <X aria-hidden className="size-3" strokeWidth={1.5} />
            </button>
          ))}
          {(chips.length > 0 || filters.q) && (
            <button type="button" onClick={clearAll} className="min-h-8 px-2 caption-4 underline underline-offset-4 hover:text-olive">
              Clear all
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <ul className="grid gap-x-6 gap-y-16 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} index={products.indexOf(p)} priority={i < 3} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-6 border border-line px-6 py-16 md:px-12">
            <p className="heading-3">No surfaces match those filters.</p>
            <p className="body-6 max-w-md text-ink-soft">
              Try removing a filter or searching for something broader, like “marble” or “outdoor”. The showroom also carries
              more than is shown online, so ask us if you are looking for something specific.
            </p>
            <button type="button" onClick={clearAll} className="inline-flex min-h-11 items-center border border-graphite px-6 button-sm uppercase tracking-[0.14em] hover:bg-graphite hover:text-chalk">
              Clear filters
            </button>
          </div>
        )}
      </div>

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filters" description={`${results.length} surfaces match`}>
        {filterPanel}
        <div className="sticky bottom-0 -mx-6 mt-12 flex gap-4 border-t border-line bg-chalk px-6 py-4 sm:-mx-8 sm:px-8">
          <button type="button" onClick={clearAll} className="min-h-11 flex-1 border border-line button-sm uppercase tracking-[0.14em]">
            Clear
          </button>
          <button type="button" onClick={() => setSheetOpen(false)} className="min-h-11 flex-1 bg-graphite button-sm uppercase tracking-[0.14em] text-chalk">
            Show {results.length}
          </button>
        </div>
      </Sheet>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow text-ink-soft">{title}</legend>
      <div className="mt-4">{children}</div>
    </fieldset>
  );
}

type Option = { id: string; label: string; count: number };

function RadioList({ name, value, onChange, options }: { name: string; value: string | null; onChange: (v: string | null) => void; options: Option[] }) {
  return (
    <ul className="flex flex-col">
      <li>
        <label className="flex min-h-10 cursor-pointer items-center justify-between gap-4 body-6 hover:text-olive">
          <span className="flex items-center gap-3">
            <input type="radio" name={name} checked={value === null} onChange={() => onChange(null)} className="size-4 accent-olive" />
            All
          </span>
        </label>
      </li>
      {options.map((o) => (
        <li key={o.id}>
          <label className={`flex min-h-10 cursor-pointer items-center justify-between gap-4 body-6 hover:text-olive ${o.count === 0 ? "opacity-50" : ""}`}>
            <span className="flex items-center gap-3">
              <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="size-4 accent-olive" />
              {o.label}
            </span>
            <span className="caption-5 text-ink-soft">{o.count}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

function CheckList({ values, onToggle, options }: { values: string[]; onToggle: (v: string) => void; options: Option[] }) {
  return (
    <ul className="flex flex-col">
      {options.map((o) => (
        <li key={o.id}>
          <label className={`flex min-h-10 cursor-pointer items-center justify-between gap-4 body-6 hover:text-olive ${o.count === 0 ? "opacity-50" : ""}`}>
            <span className="flex items-center gap-3">
              <input type="checkbox" checked={values.includes(o.id)} onChange={() => onToggle(o.id)} className="size-4 accent-olive" />
              {o.label}
            </span>
            <span className="caption-5 text-ink-soft">{o.count}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
