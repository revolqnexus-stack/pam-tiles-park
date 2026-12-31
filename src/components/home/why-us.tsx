import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";

/** Reasons that are true of the business today. No invented numbers. */
const reasons = [
  {
    title: "Tiles and sanitaryware in one place",
    body: "Floors, walls, sanitaryware and bath fittings, so the tile and the basin are chosen together.",
  },
  {
    title: "See it before you buy",
    body: "Judge colour and sheen in daylight at a showroom near you, from Kothamangalam to Pala, or preview it first in the planner.",
  },
  {
    title: "Quick answers on WhatsApp",
    body: "Send a code or a photo and ask for the price and stock. No forms, no waiting for a call back.",
  },
  {
    title: "Quantities worked out",
    body: "Room size in, tile count out, with wastage. We confirm the box count before you order.",
  },
];

/**
 * Editorial spread: one large photograph carries the section, the reasons
 * sit beside it as a numbered index rather than a row of identical cards.
 */
export function WhyUs() {
  return (
    <section aria-labelledby="why-title" className="bg-ivory">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-6 py-20 md:py-24 lg:grid-cols-12 lg:gap-16 lg:px-12">
        <Reveal className="relative lg:col-span-7">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-stone sm:aspect-[4/3] lg:aspect-[5/6]">
            <Photo name="bathDark" sizes="(min-width: 1024px) 55vw, 100vw" className="object-[50%_60%]" />
          </div>
          {/* Offset material swatch breaks the rectangle, as on a sample board */}
          <div className="absolute -bottom-6 right-6 hidden w-40 overflow-hidden rounded-2xl ring-8 ring-ivory sm:block lg:-right-8 lg:bottom-16 lg:w-48">
            <div className="relative aspect-square bg-stone">
              <Photo name="texAnthracite" alt="" sizes="192px" />
            </div>
          </div>
          <p className="caption-5 mt-4 max-w-sm text-ink-soft sm:max-w-xs">Large format charcoal floor and walls, with the bath and fittings picked at the same counter.</p>
        </Reveal>

        <div className="flex flex-col lg:col-span-5 lg:pt-8">
          <Reveal>
            <p className="eyebrow section-no text-olive">Why choose us</p>
            <h2 id="why-title" className="heading-2 mt-4 text-balance text-graphite">
              A showroom that makes <em>choosing easy.</em>
            </h2>
            <p className="body-3 mt-6 max-w-md text-pretty text-ink-soft">
              One visit covers the floor, the walls and the bathroom. The team helps you compare, count and decide.
            </p>
          </Reveal>

          <ol className="mt-10 flex flex-col border-b border-line md:mt-12">
            {reasons.map((r, i) => (
              <Reveal as="li" key={r.title} delay={i * 0.06}>
                <div className="group grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-line py-6 transition-colors duration-300 ease-soft hover:border-taupe">
                  <span className="caption-4 pt-1 font-mono text-taupe transition-colors duration-300 ease-soft group-hover:text-bronze">0{i + 1}</span>
                  <div className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
                    <h3 className="title-2 text-graphite">{r.title}</h3>
                    <p className="body-6 mt-2 max-w-md text-pretty text-ink-soft">{r.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
