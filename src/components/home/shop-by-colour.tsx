import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { SectionHeading } from "@/components/ui/section-heading";
import { colours } from "@/data/colours";

/**
 * Colour as tall swatch strips laid edge to edge, like samples on a board.
 * Hovering one brings it forward and quietens the rest. Phones swipe.
 */
export function ShopByColour() {
  return (
    <section aria-labelledby="colour-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow="Shop by colour"
          title={
            <span id="colour-title">
              Start with a shade, <em>then find the tile.</em>
            </span>
          }
          intro="Quiet neutrals, warm timbers and deep stone tones, sorted by colour so the right one is easy to spot."
        />
        <ul className="group/strips -mx-6 mt-12 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 scrollbar-none md:mt-16 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible lg:px-0">
          {colours.map((c, i) => (
            <li
              key={c.id}
              data-cursor="View"
              className="w-[62%] shrink-0 snap-start transition-opacity duration-500 ease-soft sm:w-[38%] lg:w-auto lg:group-hover/strips:opacity-55 lg:hover:!opacity-100 lg:focus-within:!opacity-100"
            >
              <Link
                href={`/collections?colour=${c.id}`}
                className="group relative flex h-96 flex-col justify-between overflow-hidden rounded-2xl bg-stone p-3 lg:h-[34rem]"
              >
                <Photo
                  name={c.image}
                  alt=""
                  sizes="(min-width: 1024px) 19vw, (min-width: 640px) 38vw, 62vw"
                  className="transition-transform duration-[1400ms] ease-soft group-hover:scale-110"
                />
                <span className="glass relative self-start rounded-full px-3 py-1 caption-4 font-mono text-graphite">0{i + 1}</span>
                <span className="glass relative flex flex-col rounded-xl px-4 py-3 text-graphite">
                  <span className="title-3 flex items-center justify-between gap-3">
                    {c.name}
                    <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                  <span className="caption-5 mt-1 text-ink-soft">{c.note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
