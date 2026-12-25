import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { business } from "@/data/business";
import { brands, relationshipLabel, showBrandSection } from "@/data/brands";
import { quickWhatsappUrl } from "@/lib/whatsapp";

/** Practical guidance only. Nothing here describes a brand's products. */
const notes = [
  {
    title: "Ranges change",
    body: "Which designs are on display changes with stock. Message the brand and design you have in mind before you travel.",
  },
  {
    title: "Bring a reference",
    body: "A photo, a design name or a code from a brand catalogue helps the team find what you saw, or the closest match.",
  },
  {
    title: "Compare looks, not labels",
    body: "A similar marble or wood look can appear in more than one range. Ask to see the options next to each other.",
  },
];

/**
 * Text based brand treatments. Wording reflects only what is known (see
 * relationshipLabel in src/data/brands.ts). No logos, no authorisation claims.
 */
export function BrandSection() {
  const visible = brands.filter((b) => b.show);
  if (!showBrandSection || visible.length === 0) return null;

  const allConfirmed = visible.every((b) => b.relationship !== "listed");

  return (
    <section aria-labelledby="brands-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <Reveal className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow text-olive">Brands</p>
            <h2 id="brands-title" className="heading-2 mt-4">
              Materials from names worth knowing.
            </h2>
          </div>
          <p className="body-6 text-ink-soft md:col-span-4 md:col-start-9">
            {allConfirmed
              ? "Ask in the showroom about current ranges from each brand."
              : "These brands are associated with the showroom in public listings. The website does not show their ranges, so ask the team what is on display."}
          </p>
        </Reveal>

        <ul className="mt-12 grid border-t border-line sm:grid-cols-3 md:mt-16">
          {visible.map((b, i) => (
            <Reveal
              as="li"
              key={b.id}
              delay={i * 0.08}
              className="border-b border-line sm:border-r sm:last:border-r-0 sm:first:[&>div]:pl-0"
            >
              <div className="flex h-full flex-col gap-6 py-8 sm:px-8 md:gap-10 md:py-12">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="caption-4 text-ink-soft">0{i + 1}</span>
                  <span className="caption-4 text-right text-ink-soft">{relationshipLabel[b.relationship]}</span>
                </div>
                <p className="font-serif text-4xl leading-none font-light tracking-tight text-graphite md:text-5xl lg:text-6xl">
                  {b.name}
                </p>
                <a
                  href={quickWhatsappUrl(
                    `Hello ${business.name}. Which ${b.name} designs can I see at the showroom at the moment?`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/b mt-auto inline-flex min-h-11 w-fit items-center gap-2 button-sm uppercase tracking-[0.14em] text-graphite"
                >
                  <span className="link-line">Ask what is on display</span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 transition-transform duration-500 ease-soft group-hover/b:-translate-y-0.5 group-hover/b:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                  <span className="sr-only">(opens WhatsApp)</span>
                </a>
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal as="div" className="mt-12 md:mt-16">
          <ul className="grid gap-8 md:grid-cols-3 md:gap-6">
            {notes.map((n) => (
              <li key={n.title} className="max-w-sm">
                <p className="title-3 text-graphite">{n.title}</p>
                <p className="body-6 mt-2 text-ink-soft">{n.body}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
