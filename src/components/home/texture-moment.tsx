import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";

/**
 * A full bleed pause between the catalogue and the inspiration gallery:
 * one surface up close and a single line. Breaks the run of grids.
 */
export function TextureMoment() {
  return (
    <section aria-label="Calacatta Oro up close" className="relative isolate flex min-h-[32rem] items-end overflow-hidden bg-stone md:min-h-0 md:aspect-[21/9]">
      <Photo name="texCalacatta" sizes="100vw" className="-z-10" />
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-4 px-6 py-12 md:flex-row md:items-end md:justify-between md:py-16 lg:px-12">
        <Reveal as="div">
          <p className="heading-2 max-w-3xl text-balance text-graphite">
            Up close, the <em>vein</em> is the whole story.
          </p>
        </Reveal>
        <Link
          href="/collections/calacatta-oro"
          className="glass shrink-0 self-start rounded-full px-4 py-2 caption-4 uppercase tracking-[0.14em] text-graphite transition-transform duration-300 ease-soft hover:-translate-y-0.5 active:scale-[0.98] md:self-auto"
        >
          Calacatta Oro · Marble look
        </Link>
      </div>
    </section>
  );
}
