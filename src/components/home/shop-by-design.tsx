import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { collections } from "@/data/categories";
import type { CollectionId } from "@/types/product";

/** One material close up per look, cut as an arch like a showroom sample board */
const looks: { id: CollectionId; image: string }[] = [
  { id: "marble-look", image: "texStatuario" },
  { id: "stone-look", image: "texSandStone" },
  { id: "wood-look", image: "texOakHerringbone" },
  { id: "concrete", image: "texCement" },
  { id: "glossy", image: "texCalacatta" },
  { id: "matte", image: "texSlate" },
];

export function ShopByDesign() {
  return (
    <section aria-labelledby="design-title" className="bg-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow="Shop by design"
          title={
            <span id="design-title">
              Choose the look. <em>We will find the tile.</em>
            </span>
          }
          intro="Marble, stone, timber or concrete, in a high gloss or a soft matte. Every look comes in sizes for floors and walls."
        />
        <ul className="-mx-6 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 scrollbar-none md:mt-16 lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-6 lg:overflow-visible lg:px-0">
          {looks.map((l, i) => {
            const c = collections.find((x) => x.id === l.id)!;
            return (
              <Reveal as="li" key={l.id} delay={i * 0.06} className="w-40 shrink-0 snap-start sm:w-48 lg:w-auto">
                <Link href={`/collections?category=${l.id}`} className="group flex flex-col">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-2xl bg-stone ring-1 ring-line/70">
                    <Photo name={l.image} alt="" sizes="(min-width: 1024px) 15vw, 192px" className="transition-transform duration-[1400ms] ease-soft group-hover:scale-110" />
                  </div>
                  <h3 className="title-2 mt-4 text-center transition-colors duration-300 ease-soft group-hover:text-olive">{c.name}</h3>
                  <p className="caption-5 mt-1 text-center text-ink-soft">{c.summary}</p>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
