"use client";

import { useState } from "react";
import { spaces } from "@/data/categories";
import { Gallery, type GalleryItem } from "./gallery";

/** Inspiration gallery with a simple space filter. */
export function InspirationBrowser({ items }: { items: (GalleryItem & { space: string })[] }) {
  const [space, setSpace] = useState<string | null>(null);
  const visible = space ? items.filter((i) => i.space === space) : items;
  const options = [{ id: null as string | null, name: "All spaces" }, ...spaces.map((s) => ({ id: s.id as string | null, name: s.name }))];

  return (
    <>
      <div role="group" aria-label="Filter by space" className="-mx-6 mb-12 flex gap-2 overflow-x-auto px-6 pb-2 scrollbar-none lg:mx-0 lg:flex-wrap lg:px-0">
        {options.map((o) => {
          const active = space === o.id;
          return (
            <button
              key={o.name}
              type="button"
              aria-pressed={active}
              onClick={() => setSpace(o.id)}
              className={`min-h-11 shrink-0 border px-4 button-sm transition-colors duration-300 ease-soft ${
                active ? "border-graphite bg-graphite text-chalk" : "border-line text-graphite hover:border-graphite"
              }`}
            >
              {o.name}
            </button>
          );
        })}
      </div>
      <Gallery key={space ?? "all"} items={visible} />
    </>
  );
}
