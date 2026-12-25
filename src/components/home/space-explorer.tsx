import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { spaces } from "@/data/categories";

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
                <div aria-hidden className="absolute inset-0 bg-graphite/30 transition-colors duration-700 ease-soft group-hover:bg-graphite/45" />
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
      </div>
    </section>
  );
}
