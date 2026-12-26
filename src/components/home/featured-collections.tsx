import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { PendingNote } from "@/components/ui/badges";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { collections } from "@/data/categories";
import type { Product } from "@/types/product";

export function FeaturedCollections({ products, eyebrow = "Collections" }: { products: Product[]; eyebrow?: string }) {
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const counts = new Map(collections.map((c) => [c.id, products.filter((p) => p.collections.includes(c.id)).length]));
  const hasDemo = products.some((p) => p.isDemo);

  return (
    <section aria-labelledby="collections-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow={eyebrow}
          title={<span id="collections-title">Surfaces chosen for the way you live.</span>}
          intro="Marble, stone, timber and concrete looks in finishes from mirror gloss to soft matte. Browse by material, then see them in person."
          action={<ButtonLink href="/collections" variant="outline">View all surfaces</ButtonLink>}
        />

        <div className="mt-12 grid gap-16 md:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Below lg the index follows the products, so the first screen of the
              section shows surfaces rather than a nine row list. */}
          <Reveal as="div" className="order-last lg:order-none lg:col-span-3">
            <nav aria-label="Collections index" className="lg:sticky lg:top-40">
              <p className="eyebrow text-ink-soft">Browse by material</p>
              <ul className="mt-6 border-t border-line">
                {collections.map((c) => (
                  <li key={c.id} className="border-b border-line">
                    <Link
                      href={`/collections?category=${c.id}`}
                      className="group flex items-baseline justify-between gap-4 py-3 transition-colors duration-300 ease-soft hover:text-olive"
                    >
                      <span className="title-3 transition-transform duration-500 ease-soft group-hover:translate-x-1">{c.name}</span>
                      <span className="caption-4 text-ink-soft">{String(counts.get(c.id) ?? 0).padStart(2, "0")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {hasDemo && (
                <PendingNote className="mt-6">
                  Products shown are illustrative samples while the showroom catalogue is being photographed.
                </PendingNote>
              )}
            </nav>
          </Reveal>

          <ul className="grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
            {featured.map((p, i) => (
              <Reveal as="li" key={p.id} delay={(i % 3) * 0.08} className={i % 3 === 1 ? "lg:mt-16" : ""}>
                <ProductCard product={p} index={products.indexOf(p)} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 90vw" />
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
