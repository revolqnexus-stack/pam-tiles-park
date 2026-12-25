import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { heroFloors } from "@/data/renders";

/** Worked example shown on the calculator card. 4 × 3 m, 600 mm tiles, 10% wastage. */
const EXAMPLE = { room: "4 × 3 m room", tile: "600 × 600 mm", wastage: "10%", result: 37 };

function Cta({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center gap-2 button-sm uppercase tracking-[0.14em]">
      <span className="link-line group-hover:after:origin-left group-hover:after:scale-x-100">{children}</span>
      <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">→</span>
    </span>
  );
}

export function ToolsFeature() {
  const [a, b] = heroFloors;

  return (
    <section aria-labelledby="tools-title" className="bg-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-olive">Plan before you visit</p>
            <h2 id="tools-title" className="heading-2 mt-4 max-w-2xl text-balance">
              Try it on your floor. <em>Then count the boxes.</em>
            </h2>
          </div>
          <p className="body-6 max-w-sm text-ink-soft">
            Two free tools. Nothing to sign up for, and nothing leaves your phone until you choose to send it.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-12 md:gap-6">
          {/* My Space: the same room, two floors, crossfading */}
          <Reveal delay={0.05} className="md:col-span-7">
            <Link
              href="/my-space"
              className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden bg-stone text-chalk sm:aspect-[16/11]"
            >
              <Image src={a.src} alt="" fill sizes="(min-width: 768px) 55vw, 92vw" className="-z-10 object-cover transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.03]" />
              <Image
                src={b.src}
                alt=""
                fill
                sizes="(min-width: 768px) 55vw, 92vw"
                className="tools-crossfade -z-10 object-cover transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.03]"
              />
              <span aria-hidden className="absolute inset-0 -z-10 bg-graphite/25" />
              <span className="glass-dark absolute left-4 top-4 rounded-full px-3 py-1.5 caption-4 uppercase tracking-[0.14em] md:left-6 md:top-6">
                <span className="tools-label-a">{a.name}</span>
                <span className="tools-label-b">{b.name}</span>
              </span>
              <div className="glass-dark m-4 flex flex-col gap-3 rounded-2xl p-6 md:m-6 md:max-w-md md:p-8">
                <p className="eyebrow text-chalk/70">01 · My Space</p>
                <h3 className="heading-4">See a surface in your own room.</h3>
                <p className="body-6 text-chalk/75">
                  Upload a photo, tap the four corners of the floor and lay real sized tiles on it. Send the picture to the
                  showroom in one tap.
                </p>
                <span className="mt-2">
                  <Cta>Try My Space</Cta>
                </span>
              </div>
            </Link>
          </Reveal>

          {/* Calculator: a worked example on a tile grid */}
          <Reveal delay={0.12} className="md:col-span-5">
            <Link
              href="/tile-calculator"
              className="group flex h-full flex-col overflow-hidden border border-line bg-ivory transition-colors duration-500 ease-soft hover:border-taupe"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-stone md:aspect-auto md:flex-1">
                <Photo name="bathDark" sizes="(min-width: 768px) 40vw, 92vw" className="transition-transform duration-[1400ms] ease-soft group-hover:scale-[1.04]" />
                <dl className="glass absolute bottom-4 left-4 right-4 grid grid-cols-[1fr_auto] items-end gap-x-6 gap-y-1 rounded-2xl p-4 text-graphite md:bottom-6 md:left-6 md:right-auto md:min-w-72">
                  <dt className="caption-4 uppercase tracking-[0.14em] text-ink-soft">Example</dt>
                  <dd className="row-span-3 text-right">
                    <span className="heading-2 block leading-none">{EXAMPLE.result}</span>
                    <span className="caption-5 text-ink-soft">tiles</span>
                  </dd>
                  <dd className="body-5">
                    {EXAMPLE.room} · {EXAMPLE.tile}
                  </dd>
                  <dd className="caption-5 text-ink-soft">With {EXAMPLE.wastage} wastage</dd>
                </dl>
              </div>
              <div className="flex flex-col gap-3 p-6 md:p-8">
                <p className="eyebrow text-olive">02 · Tile calculator</p>
                <h3 className="heading-4">Know how many tiles you need.</h3>
                <p className="body-6 max-w-md text-ink-soft">
                  Enter your room and tile sizes in feet, metres or millimetres. Get an estimate with a wastage allowance.
                </p>
                <span className="mt-2">
                  <Cta>Calculate quantity</Cta>
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
