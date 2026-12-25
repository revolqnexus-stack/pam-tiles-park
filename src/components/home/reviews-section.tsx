import { ArrowUpRight, Star } from "lucide-react";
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
              <div className="border border-line bg-ivory p-8 md:p-12">
                <div className="flex gap-1 text-bronze" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="size-4" strokeWidth={1.5} />
                  ))}
                </div>
                <p className="heading-4 mt-6">Customer stories are being collected.</p>
                <p className="body-6 mt-4 max-w-md text-ink-soft">
                  We only publish reviews from real customers, with their permission. Until then, you can read what people
                  say about the studio on its Google listing.
                </p>
                <a
                  href={business.location.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex min-h-11 items-center gap-2 button-sm uppercase tracking-[0.14em] text-graphite"
                >
                  <span className="link-line">Read reviews on Google</span>
                  <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />
                </a>
              </div>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
