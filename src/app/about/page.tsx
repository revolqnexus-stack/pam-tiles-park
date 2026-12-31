import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { branchPlaces, business, visibleBranches } from "@/data/business";

export const metadata: Metadata = {
  title: "About PAM Tiles Park",
  description: `${business.name} and ${business.sisterBrand} are tiles, sanitaryware and bath fittings showrooms in ${branchPlaces()}, Kerala.`,
  alternates: { canonical: "/about" },
};

const steps = [
  {
    title: "Start with the room",
    body: "Tell us about the space: how it is used, the light it gets and the feeling you want. A family kitchen and a quiet bedroom need different things.",
  },
  {
    title: "Compare side by side",
    body: "See finishes and sizes next to each other at full scale. Gloss against matte, warm whites against cool, large formats against small.",
  },
  {
    title: "Plan the quantity",
    body: "Work out how much you need with a sensible allowance for cuts, so you are not short on the day or left with boxes you do not need.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto max-w-[90rem] px-6 pt-32 md:pt-40 lg:px-12">
        <Reveal className="max-w-5xl">
          <p className="eyebrow text-olive">About {business.name}</p>
          <h1 className="heading-1 mt-6 md:text-6xl lg:text-7xl">
            Every space begins
            <br />
            with a surface.
          </h1>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[90rem] px-6 py-24 lg:px-12">
        <div className="grid grid-cols-12 gap-4 md:gap-6">
          <ImageReveal className="relative col-span-12 aspect-[4/3] md:col-span-8 md:aspect-[16/10]">
            <Photo name="heritageVeranda" priority sizes="(min-width: 768px) 66vw, 100vw" />
          </ImageReveal>
          <ImageReveal delay={0.1} className="relative col-span-6 col-start-7 aspect-[3/4] md:col-span-4 md:mt-24">
            <Photo name="texAthangudi" sizes="(min-width: 768px) 33vw, 50vw" />
          </ImageReveal>
        </div>
        <div className="mt-24 grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 className="heading-2">Showrooms across central Kerala for floors, walls and bathrooms.</h2>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-6 lg:col-span-6 lg:col-start-7">
            <p className="body-1">
              {business.name} is a tiles, sanitaryware and bath fittings retailer based in {business.address.city}, with{" "}
              {visibleBranches.length} showrooms in {branchPlaces()}. In Pala the showroom is called {business.sisterBrand}. We
              help homeowners, builders and designers choose the floors, walls and bathrooms that will shape how a space feels
              every day.
            </p>
            <p className="body-3 text-ink-soft">
              Choosing tiles is a decision you live with for years. It deserves time, good light and honest advice about what
              will work in your room. That is what our showrooms are for.
            </p>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="approach-title" className="on-dark bg-graphite text-chalk">
        <div className="mx-auto max-w-[90rem] px-6 py-24 lg:px-12">
          <Reveal>
            <p className="eyebrow text-stone">How we help</p>
            <h2 id="approach-title" className="heading-2 mt-4 max-w-2xl">
              From first idea to the right number of boxes.
            </h2>
          </Reveal>
          <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-6">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.08} className="border-t border-chalk/30 pt-6">
                <span className="caption-4 text-chalk/60">0{i + 1}</span>
                <h3 className="heading-4 mt-4">{s.title}</h3>
                <p className="body-6 mt-2 max-w-sm text-chalk/75">{s.body}</p>
              </Reveal>
            ))}
          </ol>
          <div className="mt-16 flex flex-col gap-4 sm:flex-row">
            <ButtonLink href="/showroom" variant="light">
              Visit the showroom
            </ButtonLink>
            <ButtonLink href="/collections" variant="outline-light">
              Explore collections
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
