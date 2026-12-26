import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Rail } from "@/components/ui/rail";
import { collections } from "@/data/categories";
import type { CollectionId } from "@/types/product";

/** Each look shown in a room, so the shopper sees the tile at full scale */
const looks: { id: CollectionId; image: string }[] = [
  { id: "marble-look", image: "kitchenMarble" },
  { id: "wood-look", image: "livingOak" },
  { id: "stone-look", image: "bathStone" },
  { id: "large-format", image: "heroLiving" },
  { id: "concrete", image: "commercialCorridor" },
  { id: "glossy", image: "bathMarble" },
  { id: "matte", image: "bedroomCalm" },
  { id: "outdoor", image: "livingTerrace" },
];

export function ShopByDesign() {
  return (
    <Rail
      id="design-title"
      tone="dark"
      eyebrow="Shop by design"
      title={
        <>
          Choose the look. <em>We will find the tile.</em>
        </>
      }
      intro="Marble, timber, stone or concrete, in a high gloss or a soft matte. Every look comes in sizes for floors and walls."
      viewAll={{ href: "/collections", label: "View all" }}
      label="Looks"
      slideClass="basis-[72%] sm:basis-[42%] md:basis-1/3 lg:basis-1/5"
    >
      {looks.map((l) => {
        const c = collections.find((x) => x.id === l.id)!;
        return (
          <Link
            key={l.id}
            href={`/collections?category=${l.id}`}
            className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl bg-ink-soft"
          >
            <Photo
              name={l.image}
              sizes="(min-width: 1024px) 19vw, (min-width: 768px) 32vw, (min-width: 640px) 42vw, 72vw"
              className="transition-transform duration-[1400ms] ease-soft group-hover:scale-105"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-graphite/60 to-transparent" />
            <div className="relative p-3">
              <h3 className="glass-dark rounded-xl px-4 py-3 text-center caption-3 uppercase tracking-[0.18em] text-chalk transition-colors duration-300 ease-soft group-hover:bg-chalk/25">
                {c.name}
              </h3>
            </div>
          </Link>
        );
      })}
    </Rail>
  );
}
