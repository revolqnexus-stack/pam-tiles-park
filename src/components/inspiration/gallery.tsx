"use client";

import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { Sheet } from "@/components/ui/sheet";

export type GalleryItem = {
  id: string;
  title: string;
  spaceName: string;
  image: string;
  alt: string;
  note: string;
  shape: "tall" | "wide" | "square";
  related: { slug: string; name: string; image: string; isDemo: boolean }[];
};

/** Small square of the product's texture, so photo and surface read together. */
function Swatch({ image, className = "size-8" }: { image: string; className?: string }) {
  return (
    <span aria-hidden className={`relative block shrink-0 overflow-hidden bg-stone ${className}`}>
      <Photo name={image} alt="" sizes="48px" />
    </span>
  );
}

const aspect = { tall: "aspect-[3/4]", wide: "aspect-[4/3]", square: "aspect-square" };

/** Masonry gallery with an accessible detail view (arrow keys move between images). */
export function Gallery({ items }: { items: GalleryItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = openIndex !== null ? items[openIndex] : null;

  const step = useCallback(
    (dir: 1 | -1) => setOpenIndex((i) => (i === null ? i : (i + dir + items.length) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, step]);

  if (items.length === 0) {
    return (
      <div className="border border-line px-6 py-16 text-center">
        <p className="heading-4">No images in this space yet</p>
        <p className="body-6 mt-2 text-ink-soft">Try another space, or visit the showroom to see surfaces in person.</p>
      </div>
    );
  }

  return (
    <>
      <ul className="columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3">
        {items.map((item, i) => (
          <Reveal as="li" key={item.id} delay={(i % 3) * 0.06} className="mb-4 break-inside-avoid md:mb-6">
            <button
              type="button"
              onClick={() => setOpenIndex(i)}
              className="group relative block w-full overflow-hidden bg-stone text-left"
              aria-label={`Open ${item.title}`}
            >
              <div className={`relative ${aspect[item.shape]}`}>
                <Photo
                  name={item.image}
                  alt={item.alt}
                  sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 92vw"
                  className="transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.04]"
                />
              </div>
              <div className="absolute inset-0 bg-graphite/0 transition-colors duration-500 ease-soft group-hover:bg-graphite/25" />
              <span className="absolute top-4 right-4 grid size-11 place-items-center bg-chalk/90 text-graphite opacity-0 transition-opacity duration-300 ease-soft group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand aria-hidden className="size-4" strokeWidth={1.5} />
              </span>
            </button>
            <div className="flex items-baseline justify-between gap-4 pt-4">
              <p className="title-3">{item.title}</p>
              <p className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{item.spaceName}</p>
            </div>
            {item.related[0] && (
              <Link
                href={`/collections/${item.related[0].slug}`}
                className="group/rel mt-3 flex min-h-11 items-center gap-3 border-t border-line pt-3 text-graphite"
              >
                <Swatch image={item.related[0].image} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="caption-5 text-ink-soft">
                    Similar look{item.related[0].isDemo ? " · Sample" : ""}
                  </span>
                  <span className="body-5 truncate transition-colors duration-300 ease-soft group-hover/rel:text-olive">
                    {item.related[0].name}
                    {item.related.length > 1 && <span className="text-ink-soft"> and {item.related.length - 1} more</span>}
                  </span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 transition-transform duration-500 ease-soft group-hover/rel:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            )}
          </Reveal>
        ))}
      </ul>

      <Sheet open={current !== null} onClose={() => setOpenIndex(null)} title={current?.title ?? ""} description={current?.spaceName} variant="center">
        {current && (
          <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
            <div className="relative aspect-[4/3] bg-stone">
              <Photo key={current.id} name={current.image} alt={current.alt} sizes="(min-width: 1024px) 44rem, 92vw" className="object-cover" />
            </div>
            <div className="flex flex-col gap-6">
              <p className="body-3 text-graphite">{current.note}</p>
              {current.related.length > 0 && (
                <div>
                  <p className="eyebrow text-ink-soft">Similar surfaces</p>
                  <ul className="mt-4 border-t border-line">
                    {current.related.map((r) => (
                      <li key={r.slug} className="border-b border-line">
                        <Link href={`/collections/${r.slug}`} className="group flex min-h-11 items-center gap-3 py-2 title-4 hover:text-olive">
                          <Swatch image={r.image} className="size-10" />
                          <span className="flex-1">{r.name}</span>
                          <ArrowRight aria-hidden className="size-4 transition-transform duration-500 ease-soft group-hover:translate-x-1" strokeWidth={1.5} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="caption-5 mt-4 text-ink-soft">Illustrative photo and sample pairing, not a showroom project.</p>
                </div>
              )}
              <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4">
                <button type="button" onClick={() => step(-1)} className="inline-flex min-h-11 items-center gap-2 body-5 hover:text-olive">
                  <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} /> Previous
                </button>
                <span className="caption-4 text-ink-soft">
                  {(openIndex ?? 0) + 1} / {items.length}
                </span>
                <button type="button" onClick={() => step(1)} className="inline-flex min-h-11 items-center gap-2 body-5 hover:text-olive">
                  Next <ArrowRight aria-hidden className="size-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </>
  );
}
