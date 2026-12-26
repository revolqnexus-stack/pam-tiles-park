import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";

/** Worked example: 4 × 3 m room, 600 × 600 mm tiles, 10% wastage = 37 tiles */
export function CalculatorBanner() {
  return (
    <section aria-labelledby="calc-banner-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 pb-20 md:pb-24 lg:px-12">
        <Reveal>
          <div className="on-dark relative isolate grid overflow-hidden rounded-3xl bg-olive text-chalk md:grid-cols-12">
            <div className="flex flex-col justify-center gap-6 p-8 md:col-span-7 md:p-12 lg:p-16">
              <p className="eyebrow section-no text-chalk/70">Tile calculator</p>
              <h2 id="calc-banner-title" className="heading-2 text-balance">
                How many tiles for your room? <em>Know before you visit.</em>
              </h2>
              <p className="body-6 max-w-md text-chalk/80">Room size in feet or metres, any tile size, a wastage allowance. The estimate goes straight to WhatsApp if you want a quote.</p>
              <div>
                <ButtonLink href="/tile-calculator" variant="light">
                  Open the calculator
                </ButtonLink>
              </div>
            </div>
            <div className="relative min-h-64 md:col-span-5">
              <Photo name="texGesso" alt="" sizes="(min-width: 768px) 40vw, 100vw" />
              <dl className="glass absolute right-6 bottom-6 left-6 grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-1 rounded-2xl p-5 text-graphite md:left-auto md:min-w-72">
                <dt className="caption-4 uppercase tracking-[0.14em] text-ink-soft">Example</dt>
                <dd className="row-span-3 text-right">
                  <span className="heading-2 block leading-none tabular-nums">37</span>
                  <span className="caption-5 text-ink-soft">tiles</span>
                </dd>
                <dd className="body-5">4 × 3 m room · 600 × 600 mm</dd>
                <dd className="caption-5 text-ink-soft">With 10% wastage</dd>
              </dl>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
