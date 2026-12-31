import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Rail } from "@/components/ui/rail";
import { staticFittings as fittings } from "@/lib/sanitaryware";

type Category = { href: string; name: string; note: string } & ({ photo: string } | { product: string });

/** Product types, as a shopper thinks of them. Rooms have their own section below. */
const categories: Category[] = [
  { href: "/collections?surface=floor", name: "Floor tiles", note: "Living, bedroom and hall floors", photo: "hallHerringbone" },
  { href: "/collections?surface=wall", name: "Wall tiles", note: "Feature walls and wet rooms", photo: "bathMarble" },
  { href: "/collections?category=large-format", name: "Large slabs", note: "Fewer joints, calmer rooms", photo: "texCalacatta" },
  { href: "/collections?space=outdoor", name: "Outdoor & parking", note: "Terraces, paths and driveways", photo: "localParking" },
  { href: "/sanitaryware?category=basins", name: "Basins", note: "Table top, wall hung, under counter", product: "p093" },
  { href: "/sanitaryware?category=wcs-bidets", name: "WCs", note: "Wall hung, single piece, rimless", product: "p124" },
  { href: "/sanitaryware?category=faucets", name: "Faucets", note: "Basin mixers and wall mixers", product: "p152" },
  { href: "/sanitaryware?category=showers", name: "Showers", note: "Overhead, hand and panels", product: "p063" },
];

export function ExploreCategories() {
  return (
    <Rail
      id="categories-title"
      className="bg-ivory"
      eyebrow="Explore categories"
      title={
        <>
          Tiles and sanitaryware, <em>side by side.</em>
        </>
      }
      intro="Everything for the floor, the walls and the bathroom, under one roof."
      viewAll={{ href: "/collections", label: "All tiles" }}
      label="Categories"
      slideClass="basis-[46%] sm:basis-1/3 md:basis-1/4 lg:basis-1/6"
    >
      {categories.map((c) => {
        const f = "product" in c ? fittings.find((x) => x.id === c.product) : undefined;
        const img = f?.images[0];
        return (
          <Link key={c.href} href={c.href} className="group flex flex-col">
            <div
              className={`relative aspect-square overflow-hidden rounded-2xl ring-1 ring-line/70 transition-shadow duration-500 ease-soft group-hover:shadow-[0_22px_40px_-24px_rgb(43_34_28/0.45)] ${
                img ? "bg-white" : "bg-stone"
              }`}
            >
              {"photo" in c ? (
                <Photo name={c.photo} alt="" sizes="(min-width: 1024px) 15vw, (min-width: 768px) 24vw, 46vw" className="transition-transform duration-[1400ms] ease-soft group-hover:scale-105" />
              ) : img ? (
                <Image
                  src={img.src}
                  alt=""
                  width={img.w}
                  height={img.h}
                  sizes="(min-width: 1024px) 15vw, (min-width: 768px) 24vw, 46vw"
                  className="absolute inset-0 size-full object-contain p-5 transition-transform duration-[1400ms] ease-soft group-hover:scale-105"
                />
              ) : null}
              <span className="glass pointer-events-none absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 caption-4 uppercase tracking-[0.14em] text-graphite">
                {"photo" in c ? "Tiles" : "Bathroom"}
              </span>
            </div>
            <h3 className="title-3 mt-4 text-center transition-colors duration-300 ease-soft group-hover:text-olive">{c.name}</h3>
            <p className="caption-5 mt-1 text-center text-balance text-ink-soft">{c.note}</p>
          </Link>
        );
      })}
    </Rail>
  );
}
