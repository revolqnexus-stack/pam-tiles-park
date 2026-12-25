import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { PendingNote } from "@/components/ui/badges";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { business } from "@/data/business";
import { localNeeds, spaces } from "@/data/categories";
import { quickWhatsappUrl } from "@/lib/whatsapp";

/** Grid spans create an asymmetric, editorial rhythm on large screens. */
const layout = [
  "aspect-[5/4] sm:aspect-[4/5] lg:col-span-7 lg:aspect-[16/10]",
  "aspect-[5/4] sm:aspect-[4/5] lg:col-span-5 lg:aspect-auto",
  "aspect-[5/4] sm:aspect-[4/5] lg:col-span-4",
  "aspect-[5/4] sm:aspect-[4/5] lg:col-span-4",
  "aspect-[5/4] sm:aspect-[4/5] lg:col-span-4",
  "aspect-[5/4] sm:col-span-2 sm:aspect-[16/9] lg:col-span-12 lg:aspect-[21/8]",
];

export function SpaceExplorer() {
  return (
    <section aria-labelledby="spaces-title" className="bg-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow="Explore by space"
          title={<span id="spaces-title">Start with the room you are dreaming of.</span>}
          intro="Every room asks something different of a surface. Begin with the space, and we will show you what works there."
        />
        <ul className="mt-12 grid grid-cols-1 md:mt-16 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-12">
          {spaces.map((space, i) => (
            <Reveal as="li" key={space.id} delay={(i % 3) * 0.08} className={layout[i]}>
              <Link
                href={`/collections?space=${space.id}`}
                className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden bg-stone text-chalk"
              >
                <Photo
                  name={space.image}
                  sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                  className="transition-transform duration-[1400ms] ease-soft group-hover:scale-105"
                />
                <div aria-hidden className="absolute inset-0 bg-graphite/20 transition-colors duration-700 ease-soft group-hover:bg-graphite/35" />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-graphite/75 via-graphite/30 to-transparent" />
                <div className="relative flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between md:gap-6 md:p-8">
                  <div className="max-w-sm">
                    <span className="caption-4 text-chalk/75">0{i + 1}</span>
                    <h3 className="heading-3 mt-2">{space.name}</h3>
                    <p className="body-6 mt-2 text-chalk/85 transition-[opacity,transform] duration-500 ease-soft md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-visible:translate-y-0 md:group-focus-visible:opacity-100">
                      {space.description}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 button-sm uppercase tracking-[0.14em]">
                    <span className="link-line group-hover:after:origin-left group-hover:after:scale-x-100">Explore</span>
                    <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </ul>

        {/* Local needs. Unconfirmed ranges ask the showroom instead of
            implying stock; see localNeeds in data/categories.ts. */}
        <div className="mt-16 md:mt-20">
          <p className="eyebrow text-ink-soft">For homes in Proddatur</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {localNeeds.map((need, i) => (
              <Reveal as="li" key={need.id} delay={i * 0.06} className="flex flex-col bg-ivory">
                <div className="relative aspect-[16/9] overflow-hidden bg-stone">
                  <Photo name={need.image} alt="" sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="heading-5">{need.name}</h3>
                  <p className="body-6 mt-2 flex-1 text-ink-soft">{need.description}</p>
                  {!need.verified && <PendingNote className="mt-4">Range to be confirmed with the showroom.</PendingNote>}
                  <a
                    href={quickWhatsappUrl(`Hello ${business.name}. ${need.ask}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-11 items-center gap-2 self-start button-sm uppercase tracking-[0.14em] text-olive transition-colors duration-300 ease-soft hover:text-graphite"
                  >
                    <WhatsAppIcon className="size-4" />
                    <span className="link-line">Ask if in stock</span>
                  </a>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
