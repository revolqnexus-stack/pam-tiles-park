import { ArrowUpRight, Info } from "lucide-react";
import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { business } from "@/data/business";
import { brands, showBrandSection } from "@/data/brands";
import { quickWhatsappUrl } from "@/lib/whatsapp";

/** One tone per card, from the palette, so the three read as a set with character */
const tones = [
  { card: "bg-chalk text-graphite ring-1 ring-line/80", stage: "bg-ivory", muted: "text-ink-soft", logo: "" },
  { card: "bg-stone/60 text-graphite", stage: "bg-chalk/60", muted: "text-ink-soft", logo: "" },
  { card: "bg-olive text-chalk", stage: "bg-chalk/10", muted: "text-chalk/75", logo: "invert" },
];

/**
 * Brand cards: logo where one has been supplied, a set wordmark otherwise.
 * Wording claims nothing beyond what is known (see src/data/brands.ts).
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
            <p className="eyebrow section-no text-olive">Brands</p>
            <h2 id="brands-title" className="heading-2 mt-4 text-balance">
              Materials from <em>names worth knowing.</em>
            </h2>
          </div>
          <p className="body-6 max-w-md text-pretty text-ink-soft md:col-span-4 md:col-start-9">
            Bring a photo, a design name or a code from any of their catalogues. The team will find it, or the closest match on display.
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-4 sm:grid-cols-3 md:mt-16 md:gap-6">
          {visible.map((b, i) => {
            const t = tones[i % tones.length];
            return (
              <Reveal as="li" key={b.id} delay={i * 0.08}>
                <a
                  href={quickWhatsappUrl(`Hello ${business.name}. Which ${b.name} designs can I see at the showroom at the moment?`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group flex h-full flex-col rounded-3xl p-2 transition-transform duration-500 ease-soft hover:-translate-y-1 ${t.card}`}
                >
                  <div className={`grid aspect-[16/9] place-items-center rounded-2xl px-8 sm:aspect-[4/3] ${t.stage}`}>
                    {b.logo ? (
                      <Image
                        src={b.logo}
                        alt={b.name}
                        width={415}
                        height={130}
                        unoptimized
                        className={`h-auto w-3/4 max-w-60 grayscale transition-[filter,transform] duration-500 ease-soft group-hover:scale-105 group-hover:grayscale-0 ${t.logo}`}
                      />
                    ) : (
                      <span className="font-serif text-4xl tracking-tight transition-transform duration-500 ease-soft group-hover:scale-105 lg:text-5xl">{b.name}</span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="title-2">{b.name}</h3>
                      <span className={`caption-4 font-mono ${t.muted}`}>0{i + 1}</span>
                    </div>
                    <p className={`body-6 text-pretty ${t.muted}`}>{b.note}</p>
                    <span className="mt-auto inline-flex min-h-11 items-center gap-2 button-sm uppercase tracking-[0.14em]">
                      <span className="link-line group-hover:after:origin-left group-hover:after:scale-x-100">Ask what is on display</span>
                      <ArrowUpRight aria-hidden className="size-4 transition-transform duration-500 ease-soft group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
                      <span className="sr-only">(opens WhatsApp)</span>
                    </span>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </ul>

        {!allConfirmed && (
          <p className="caption-5 mt-8 flex max-w-2xl items-start gap-2 text-ink-soft">
            <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.5} />
            Brands named in public dealer listings for the showroom. Ranges on display change with stock, so message before you visit. Logos belong to their owners.
          </p>
        )}
      </div>
    </section>
  );
}
