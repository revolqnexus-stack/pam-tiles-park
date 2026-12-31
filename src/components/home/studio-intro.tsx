import { TextLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { branchPlaces, business } from "@/data/business";

export function StudioIntro() {
  return (
    <section id="studio" aria-labelledby="studio-title" className="scroll-mt-20 bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow section-no text-olive">About PAM</p>
            <h2 id="studio-title" className="heading-1 mt-6 text-graphite">
              More than a surface.
              <br />
              <em>A feeling that stays.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:pt-16">
            <p className="body-1 text-graphite">
              {business.name} is a tiles, sanitaryware and bath fittings retailer in central Kerala, with showrooms in{" "}
              {branchPlaces()}. In Pala the showroom is called {business.sisterBrand}. We help homeowners, builders and
              designers find floors and walls that suit the way a room will actually be lived in.
            </p>
            <p className="body-3 text-ink-soft">
              Bring your plan, a photo of your room or simply an idea. We will lay out options side by side, talk through
              finishes and sizes, and help you work out how much you need.
            </p>
            <TextLink href="/about" className="mt-2 text-graphite">
              About PAM
            </TextLink>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-12 items-end gap-4 md:mt-20 md:gap-6">
          <ImageReveal className="relative col-span-12 aspect-[4/3] md:col-span-8 md:aspect-[16/10]">
            <Photo name="heritageNadumuttam" sizes="(min-width: 768px) 62vw, 100vw" />
            <span className="glass absolute bottom-4 left-4 rounded-full px-3 py-1.5 caption-4 uppercase tracking-[0.14em] text-graphite md:bottom-6 md:left-6">
              Room
            </span>
          </ImageReveal>
          <div className="col-span-12 grid grid-cols-2 gap-4 md:col-span-4 md:grid-cols-1 md:gap-6">
            <ImageReveal delay={0.15} className="relative aspect-square md:aspect-[4/5]">
              <Photo name="texAthangudi" sizes="(min-width: 768px) 30vw, 46vw" />
              <span className="glass absolute bottom-4 left-4 rounded-full px-3 py-1.5 caption-4 uppercase tracking-[0.14em] text-graphite">
                Surface
              </span>
            </ImageReveal>
            <Reveal delay={0.2} className="flex flex-col justify-end gap-2 border-t border-line pt-4">
              <p className="title-4 text-graphite">Red floors, Athangudi patterns, teak and laterite.</p>
              <p className="caption-5 text-ink-soft">Every room starts as a single tile in your hand. Illustrative photography of heritage homes.</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
