import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Rail } from "@/components/ui/rail";
import { colours } from "@/data/colours";

export function ShopByColour() {
  return (
    <Rail
      id="colour-title"
      className="bg-ivory"
      eyebrow="Shop by colour"
      title={
        <>
          Start with a shade, <em>then find the tile.</em>
        </>
      }
      intro="Quiet neutrals, warm timbers and deep stone tones, sorted by colour so the right one is easy to spot."
      viewAll={{ href: "/collections", label: "View all" }}
      label="Colours"
      slideClass="basis-[46%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
    >
      {colours.map((c) => (
        <Link key={c.id} href={`/collections?colour=${c.id}`} className="group flex flex-col">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-stone ring-1 ring-line/70 transition-shadow duration-500 ease-soft group-hover:shadow-[0_22px_40px_-24px_rgb(37_37_34/0.45)]">
            <Photo name={c.image} alt="" sizes="(min-width: 1024px) 19vw, (min-width: 768px) 24vw, 46vw" className="transition-transform duration-[1400ms] ease-soft group-hover:scale-110" />
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-3">
            <h3 className="title-3 transition-colors duration-300 ease-soft group-hover:text-olive">{c.name}</h3>
            <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
              →
            </span>
          </div>
          <p className="caption-5 mt-1 text-ink-soft">{c.note}</p>
        </Link>
      ))}
    </Rail>
  );
}
