import { ArrowUpRight } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { business } from "@/data/business";
import { reviews } from "@/data/reviews";

/**
 * Shows verified reviews only. Until real reviews are added to
 * src/data/reviews.ts, visitors are pointed to the public Google listing.
 */
export function ReviewsSection() {
  const verified = reviews.filter((r) => r.verified && r.consent);

  return (
    <section aria-labelledby="reviews-title" className="bg-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow text-olive">In their words</p>
            <h2 id="reviews-title" className="heading-2 mt-4">
              The best proof is a room someone loves.
            </h2>
          </Reveal>

          {verified.length > 0 ? (
            <ul className="grid gap-6 lg:col-span-7 lg:grid-cols-2">
              {verified.map((r, i) => (
                <Reveal as="li" key={r.id} delay={i * 0.08} className="flex flex-col justify-between gap-8 border border-line bg-ivory p-8">
                  <blockquote className="heading-4 text-graphite">“{r.quote}”</blockquote>
                  <footer className="flex items-center justify-between gap-4">
                    <span className="title-4">{r.author}</span>
                    <span className="caption-5 text-ink-soft">
                      {r.source}
                      {r.rating ? ` · ${r.rating}/5` : ""}
                    </span>
                  </footer>
                </Reveal>
              ))}
            </ul>
          ) : (
            <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
              <div className="relative isolate overflow-hidden bg-graphite text-chalk">
                <Photo name="livingOak" sizes="(min-width: 1024px) 45vw, 92vw" className="-z-10 opacity-45" />
                <span aria-hidden className="absolute inset-0 -z-10 bg-graphite/40" />
                <span aria-hidden className="pointer-events-none absolute -top-6 right-6 font-serif text-9xl text-bronze/60 md:right-10">
                  “
                </span>
                <div className="flex min-h-80 flex-col justify-end gap-4 p-6 md:p-10">
                  <p className="eyebrow text-chalk/70">Customer stories</p>
                  <p className="heading-3 max-w-md text-balance">
                    Real rooms, in their owners’ <em>own words.</em> Coming soon.
                  </p>
                  <p className="body-6 max-w-md text-chalk/75">
                    We only publish reviews from real customers, with their permission. Until then, read what people say
                    about the studio on its Google listing.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a
                      href={business.location.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-chalk px-5 button-sm uppercase tracking-[0.14em] text-graphite transition-transform duration-300 ease-soft hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                      Read reviews on Google
                      <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
