import { Reveal } from "@/components/ui/reveal";
import { brands, showBrandSection } from "@/data/brands";

/**
 * Text based brand treatments. Wording reflects only what is known: these
 * names appear in public dealer listings. No logos, no authorisation claims.
 */
export function BrandSection() {
  const visible = brands.filter((b) => b.show);
  if (!showBrandSection || visible.length === 0) return null;

  const allConfirmed = visible.every((b) => b.relationship !== "listed");

  return (
    <section aria-labelledby="brands-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-24 lg:px-12">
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
              : "Brands associated with the showroom in public listings. Ranges and availability vary, so please ask in the showroom."}
          </p>
        </Reveal>

        <ul className="mt-16 grid border-t border-line sm:grid-cols-3">
          {visible.map((b, i) => (
            <Reveal as="li" key={b.id} delay={i * 0.08} className="border-b border-line sm:border-b-0 sm:border-r sm:last:border-r-0 sm:first:[&>div]:pl-0">
              <div className="flex h-full flex-col justify-between gap-12 py-12 sm:px-8">
                <span className="caption-4 text-ink-soft">0{i + 1}</span>
                <p className="font-serif text-5xl leading-none font-light tracking-tight text-graphite md:text-6xl">{b.name}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
