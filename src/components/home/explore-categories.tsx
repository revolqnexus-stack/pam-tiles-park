import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { staticFittings as fittings } from "@/lib/sanitaryware";

type Category = { href: string; name: string; note: string } & ({ photo: string } | { product: string });

/** Product types, as a shopper thinks of them. Rooms have their own section below. */
const categories: Category[] = [
  { href: "/collections?surface=floor", name: "Floor tiles", note: "Living, bedroom and hall floors", photo: "hallHerringbone" },
  { href: "/collections?surface=wall", name: "Wall tiles", note: "Feature walls and wet rooms", photo: "bathMarble" },
  { href: "/collections?category=large-format", name: "Large slabs", note: "Fewer joints, calmer rooms", photo: "texBiancoSlab" },
  { href: "/collections?space=outdoor", name: "Outdoor & parking", note: "Terraces, paths and driveways", photo: "localParking" },
  { href: "/sanitaryware?category=basins", name: "Basins", note: "Table top, wall hung, under counter", product: "p093" },
  { href: "/sanitaryware?category=wcs-bidets", name: "WCs", note: "Wall hung, single piece, rimless", product: "p124" },
  { href: "/sanitaryware?category=faucets", name: "Faucets", note: "Basin mixers and wall mixers", product: "p152" },
  { href: "/sanitaryware?category=showers", name: "Showers", note: "Overhead, hand and panels", product: "p063" },
];

export function ExploreCategories() {
  return (
    <section aria-labelledby="categories-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow="Explore categories"
          title={
            <span id="categories-title">
              Tiles and sanitaryware, <em>side by side.</em>
            </span>
          }
          intro="Everything for the floor, the walls and the bathroom in one showroom. Start with what you are looking for."
        />
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-6 md:mt-16 lg:grid-cols-4">
          {categories.map((c, i) => {
            const f = "product" in c ? fittings.find((x) => x.id === c.product) : undefined;
            const img = f?.images[0];
            return (
              <Reveal as="li" key={c.href} delay={(i % 4) * 0.06}>
                <Link href={c.href} className="group flex flex-col">
                  <div className={`relative aspect-[4/5] overflow-hidden rounded-2xl ${img ? "bg-white ring-1 ring-line/70" : "bg-stone"}`}>
                    {"photo" in c ? (
                      <Photo name={c.photo} alt="" sizes="(min-width: 1024px) 22vw, 46vw" className="transition-transform duration-[1400ms] ease-soft group-hover:scale-105" />
                    ) : img ? (
                      <Image
                        src={img.src}
                        alt=""
                        width={img.w}
                        height={img.h}
                        sizes="(min-width: 1024px) 22vw, 46vw"
                        className="absolute inset-0 size-full object-contain p-6 transition-transform duration-[1400ms] ease-soft group-hover:scale-105"
                      />
                    ) : null}
                    <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-chalk/85 px-2.5 py-1 caption-4 uppercase tracking-[0.14em] text-graphite backdrop-blur-md">
                      {"photo" in c ? "Tiles" : "Jaquar"}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-3">
                    <h3 className="heading-5 transition-colors duration-300 ease-soft group-hover:text-olive">{c.name}</h3>
                    <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                  <p className="body-6 mt-1 text-ink-soft">{c.note}</p>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
