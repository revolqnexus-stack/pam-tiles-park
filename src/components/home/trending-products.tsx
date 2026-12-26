import { ProductCard } from "@/components/products/product-card";
import { FittingCard } from "@/components/sanitaryware/fitting-card";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteUrl } from "@/lib/format";
import { fittings } from "@/lib/sanitaryware";
import type { Product } from "@/types/product";

/** Showroom picks. Swap these ids for the owner's real best sellers. */
const PICKS = ["p124", "p093", "p152", "p113", "p120", "p164", "p098", "p063"];

export function TrendingProducts({ products }: { products: Product[] }) {
  const tiles = products.filter((p) => !p.featured).slice(0, 4);
  const picks = PICKS.map((id) => fittings.find((f) => f.id === id)).filter((f) => f !== undefined);
  const base = siteUrl();

  return (
    <section aria-labelledby="trending-title" className="bg-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow="Trending products"
          title={
            <span id="trending-title">
              Picked from the showroom, <em>ready to ask about.</em>
            </span>
          }
          intro="A short list from the showroom floor, from the tile underfoot to the mixer on the basin. Tap Ask price on any of them."
          action={<ButtonLink href="/sanitaryware" variant="outline">All sanitaryware</ButtonLink>}
        />

        <ul className="-mx-6 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 scrollbar-none md:mt-16 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
          {picks.map((f, i) => (
            <Reveal as="li" key={f.id} delay={(i % 4) * 0.06} className="w-56 shrink-0 snap-start lg:w-auto">
              <FittingCard fitting={f} siteUrl={base} />
            </Reveal>
          ))}
        </ul>

        <ul className="mt-16 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map((p, i) => (
            <Reveal as="li" key={p.id} delay={(i % 4) * 0.06}>
              <ProductCard product={p} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw" />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
