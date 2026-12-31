import type { Metadata } from "next";
import { Faq, type FaqItem } from "@/components/showroom/faq";
import { MapEmbed } from "@/components/showroom/map-embed";
import { ShowroomDetails } from "@/components/showroom/showroom-details";
import { Photo } from "@/components/ui/photo";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { listedBrandNames } from "@/data/brands";
import { branchPlaces, business, visibleBranches } from "@/data/business";

export const metadata: Metadata = {
  title: "Visit a showroom",
  description: `Visit ${business.name} and ${business.sisterBrand} in ${branchPlaces()}, Kerala. Addresses, phone numbers and directions.`,
  alternates: { canonical: "/showroom" },
};

const bring = [
  { title: "Your measurements", body: "Room lengths and widths, even rough ones. Feet or metres both work." },
  { title: "Photos of the space", body: "A few phone photos help us suggest colours that suit your light and furniture." },
  { title: "Your shortlist", body: "Save surfaces on this website and show us the list on your phone." },
];

const faqs: FaqItem[] = [
  {
    q: "Are prices shown on the website?",
    a: "No. Prices depend on the product, size and quantity, so we share them in the showroom or on WhatsApp once we know what you need.",
  },
  {
    q: "Is the online catalogue the full range?",
    a: "No. The products on this website are illustrative samples while the showroom catalogue is being photographed. Please visit or message us to see what is currently available.",
  },
  {
    q: "Can you help me work out how many tiles I need?",
    a: "Yes. The tile calculator on this site gives a first estimate. Share your measurements with us and we will help you refine it for your layout.",
  },
  {
    q: "Which brands can I see?",
    a: `Public dealer listings associate PAM Tiles Park with ${listedBrandNames().join(", ")}. Ranges may differ between branches, so ask the team what is on display before you visit.`,
  },
  {
    q: "I am a builder or contractor. Who do I talk to?",
    a: "Send your project details through the bulk or commercial enquiry on WhatsApp, including the approximate area, and the team will get back to you.",
  },
  {
    q: "Do I need an appointment?",
    a: "You are welcome to walk in during opening hours. If you would like someone to set aside time for you, message us on WhatsApp before you come.",
  },
];

export default function ShowroomPage() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <section className="mx-auto max-w-[90rem] px-6 pt-32 pb-24 md:pt-40 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow text-olive">Visit the showroom</p>
              <h1 className="heading-1 mt-6 md:text-6xl lg:text-7xl">Come see the surfaces in person.</h1>
              <p className="body-1 mt-8 max-w-md text-ink-soft">
                Tiles look different in daylight, at full size and under your hand. Visit us in {business.address.city} or at any branch and see them
                side by side.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-12">
              <ShowroomDetails />
            </Reveal>
          </div>
          <div className="flex flex-col gap-4 md:gap-6 lg:col-span-6 lg:col-start-7">
            <ImageReveal className="relative aspect-[4/5] bg-stone md:aspect-[4/3] lg:aspect-[4/5]">
              <Photo name="commercialLounge" priority sizes="(min-width: 1024px) 45vw, 100vw" />
              <span className="absolute bottom-3 left-3 bg-graphite/80 px-2 py-1 caption-5 text-chalk/85">
                Illustrative interior. Showroom photography to follow.
              </span>
            </ImageReveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="map-title" className="bg-chalk">
        <div className="mx-auto max-w-[90rem] px-6 py-24 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 id="map-title" className="heading-2">
              Finding us
            </h2>
            <a href={business.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="link-line inline-flex min-h-11 items-center button-sm uppercase tracking-[0.14em]">
              Open in Google Maps ↗
            </a>
          </div>
          <MapEmbed className="mt-12 aspect-[4/3] md:aspect-[21/9]" />
        </div>
      </section>

      {visibleBranches.length > 0 && (
        <section id="branches" aria-labelledby="branches-title" className="mx-auto max-w-[90rem] scroll-mt-32 px-6 pt-24 lg:px-12">
          <Reveal>
            <p className="eyebrow text-olive">Branches</p>
            <h2 id="branches-title" className="heading-2 mt-4 max-w-2xl">
              {visibleBranches.length} showrooms across central Kerala.
            </h2>
            <p className="body-6 mt-4 max-w-xl text-ink-soft">
              Addresses come from public listings. Please call before you travel to confirm the branch is open and has the range you
              want to see.
            </p>
          </Reveal>
          <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-6">
            {visibleBranches.map((b, i) => (
              <Reveal as="li" key={b.id} delay={i * 0.08} className="border-t border-graphite pt-6">
                <span className="caption-4 text-ink-soft">
                  0{i + 1} · {b.district}
                </span>
                <h3 className="heading-4 mt-4">
                  {b.place} <span className="text-ink-soft">· {b.name}</span>
                </h3>
                <p className="body-6 mt-2 max-w-xs text-ink-soft">{b.address}</p>
                <p className="caption-5 mt-2 max-w-xs text-ink-soft">{b.note}</p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
                  {b.phone && (
                    <a href={`tel:${b.phone.tel}`} className="link-line inline-flex min-h-11 items-center body-6 tabular-nums">
                      {b.phone.display}
                    </a>
                  )}
                  <a
                    href={b.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-line inline-flex min-h-11 items-center button-sm uppercase tracking-[0.14em]"
                  >
                    Map ↗
                  </a>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="bring-title" className="mx-auto max-w-[90rem] px-6 py-24 lg:px-12">
        <Reveal>
          <p className="eyebrow text-olive">Before you come</p>
          <h2 id="bring-title" className="heading-2 mt-4 max-w-2xl">
            Three things that make a visit more useful.
          </h2>
        </Reveal>
        <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-6">
          {bring.map((b, i) => (
            <Reveal as="li" key={b.title} delay={i * 0.08} className="border-t border-graphite pt-6">
              <span className="caption-4 text-ink-soft">0{i + 1}</span>
              <h3 className="heading-4 mt-4">{b.title}</h3>
              <p className="body-6 mt-2 max-w-xs text-ink-soft">{b.body}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq-title" className="bg-chalk">
        <div className="mx-auto grid max-w-[90rem] gap-12 px-6 py-24 lg:grid-cols-12 lg:px-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow text-olive">Questions</p>
            <h2 id="faq-title" className="heading-2 mt-4">
              Good to know
            </h2>
          </Reveal>
          <div className="lg:col-span-7 lg:col-start-6">
            <Faq items={faqs} />
          </div>
        </div>
      </section>
    </>
  );
}
