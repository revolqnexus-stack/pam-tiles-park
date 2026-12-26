"use client";

import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { fittingCategories, fittingTitle, type Fitting, type FittingCategoryId } from "@/lib/sanitaryware";
import { FittingCard } from "./fitting-card";

const PAGE = 24;

function readCategory(v: string | null): FittingCategoryId | null {
  return fittingCategories.some((c) => c.id === v) ? (v as FittingCategoryId) : null;
}

export function SanitarywareBrowser({ items, siteUrl }: { items: Fitting[]; siteUrl?: string }) {
  const params = useSearchParams();
  const [category, setCategory] = useState<FittingCategoryId | null>(() => readCategory(params.get("category")));
  const [q, setQ] = useState(() => params.get("q") ?? "");
  const [shown, setShown] = useState(PAGE);

  // Follow nav links that change ?category while already on this page
  const urlCategory = params.get("category");
  const [lastUrl, setLastUrl] = useState(urlCategory);
  if (urlCategory !== lastUrl) {
    setLastUrl(urlCategory);
    setCategory(readCategory(urlCategory));
    setShown(PAGE);
  }

  useEffect(() => {
    const t = setTimeout(() => {
      const p = new URLSearchParams();
      if (category) p.set("category", category);
      if (q.trim()) p.set("q", q.trim());
      const qs = p.toString();
      if (qs !== window.location.search.replace(/^\?/, "")) window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    }, 250);
    return () => clearTimeout(t);
  }, [category, q]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    items.forEach((f) => m.set(f.category, (m.get(f.category) ?? 0) + 1));
    return m;
  }, [items]);

  const results = useMemo(() => {
    const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((f) => {
      if (category && f.category !== category) return false;
      if (!terms.length) return true;
      const hay = `${fittingTitle(f)} ${f.code} ${f.alsoAvailable.join(" ")} ${f.series ?? ""} ${f.category.replace("-", " ")}`.toLowerCase();
      // Codes are matched without hyphens too, so "kus wht" and "kuswht" both work
      const flat = hay.replace(/-/g, "");
      return terms.every((t) => hay.includes(t) || flat.includes(t.replace(/-/g, "")));
    });
  }, [items, category, q]);

  const pick = (id: FittingCategoryId | null) => {
    setCategory(id);
    setShown(PAGE);
  };

  return (
    <div>
      <div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-6">
          <label className="relative block lg:w-80 lg:shrink-0">
            <span className="sr-only">Search by name or code</span>
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-soft" strokeWidth={1.5} />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setShown(PAGE);
              }}
              placeholder="Search name or code, e.g. KUS-WHT"
              className="min-h-11 w-full rounded-full bg-chalk py-2 pr-4 pl-11 body-6 ring-1 ring-line placeholder:text-taupe focus:ring-olive focus:outline-none"
            />
          </label>
          <div role="tablist" aria-label="Categories" className="-mx-6 flex gap-2 overflow-x-auto px-6 scrollbar-none lg:mx-0 lg:flex-wrap lg:px-0">
            <CategoryPill active={category === null} onClick={() => pick(null)} label="All" count={items.length} />
            {fittingCategories.map((c) => (
              <CategoryPill key={c.id} active={category === c.id} onClick={() => pick(c.id)} label={c.name} count={counts.get(c.id) ?? 0} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 py-6">
        <p className="body-5 text-ink-soft" aria-live="polite">
          {results.length} {results.length === 1 ? "product" : "products"}
        </p>
        {(q || category) && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              pick(null);
            }}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 caption-4 underline underline-offset-4 hover:text-olive"
          >
            <X aria-hidden className="size-3" strokeWidth={1.5} />
            Clear
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
            {results.slice(0, shown).map((f, i) => (
              <li key={f.id}>
                <FittingCard fitting={f} priority={i < 4} siteUrl={siteUrl} />
              </li>
            ))}
          </ul>
          {shown < results.length && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setShown((s) => s + PAGE)}
                className="inline-flex min-h-11 items-center rounded-full border border-graphite/40 px-6 button-sm uppercase tracking-[0.14em] transition-colors duration-300 ease-soft hover:bg-graphite hover:text-chalk active:scale-[0.98]"
              >
                Show more ({results.length - shown} left)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-line px-6 py-16 md:px-12">
          <p className="heading-4">Nothing matches “{q}”.</p>
          <p className="body-6 max-w-md text-ink-soft">
            Check the code on your quotation or try a shorter search, like “basin” or “mixer”. The showroom can also look it up for you on WhatsApp.
          </p>
        </div>
      )}
    </div>
  );
}

function CategoryPill({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full px-4 caption-3 uppercase tracking-[0.12em] whitespace-nowrap transition-colors duration-300 ease-soft active:scale-[0.98] ${
        active ? "bg-graphite text-chalk" : "bg-chalk text-graphite ring-1 ring-line hover:ring-graphite"
      }`}
    >
      {label}
      <span className={`tabular-nums ${active ? "text-chalk/60" : "text-ink-soft"}`}>{count}</span>
    </button>
  );
}
