import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Rail } from "@/components/ui/rail";
import { SpaceShowcase } from "./space-showcase";
import { Reveal } from "@/components/ui/reveal";
import { PendingNote } from "@/components/ui/badges";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { business } from "@/data/business";
import { localNeeds, spaces } from "@/data/categories";
import { quickWhatsappUrl } from "@/lib/whatsapp";

export function SpaceExplorer() {
  return (
    <>
      <div className="hidden lg:block">
        <SpaceShowcase spaces={spaces} />
      </div>
      <Rail
        id="spaces-title-mobile"
        className="bg-chalk lg:hidden"
        eyebrow="Shop by space"
        title="Tiles for every room in the house."
        intro="Every room asks something different of a surface. Begin with the space, and we will show you what works there."
        viewAll={{ href: "/collections", label: "View all" }}
        label="Spaces"
        slideClass="basis-[72%] sm:basis-[42%] md:basis-1/3 lg:basis-1/5"
      >
        {spaces.map((space) => (
          <Link
            key={space.id}
            href={`/collections?space=${space.id}`}
            className="group relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-2xl bg-stone text-chalk"
          >
            <Photo
              name={space.image}
              sizes="(min-width: 1024px) 19vw, (min-width: 768px) 32vw, (min-width: 640px) 42vw, 72vw"
              className="transition-transform duration-[1400ms] ease-soft group-hover:scale-105"
            />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-graphite/70 to-transparent" />
            <div className="relative p-3">
              <h3 className="glass-dark flex items-center justify-between gap-3 rounded-xl px-4 py-3 title-3 transition-colors duration-300 ease-soft group-hover:bg-chalk/25">
                {space.name}
                <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
                  →
                </span>
              </h3>
              <p className="sr-only">{space.description}</p>
            </div>
          </Link>
        ))}
      </Rail>

      {/* Local needs. Unconfirmed ranges ask the showroom instead of
          implying stock; see localNeeds in data/categories.ts. */}
      <section aria-labelledby="local-title" className="bg-chalk">
        <div className="mx-auto max-w-[90rem] px-6 pb-20 md:pb-24 lg:px-12">
          <p id="local-title" className="eyebrow text-ink-soft">
            For homes in Proddatur
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
            {localNeeds.map((need, i) => (
              <Reveal as="li" key={need.id} delay={i * 0.06} className="flex flex-col overflow-hidden rounded-2xl bg-ivory ring-1 ring-line/70">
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
      </section>
    </>
  );
}
