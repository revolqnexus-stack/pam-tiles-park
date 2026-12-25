import { TextLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { ImageReveal, Reveal } from "@/components/ui/reveal";

export function StudioIntro() {
  return (
    <section id="studio" aria-labelledby="studio-title" className="scroll-mt-20 bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow text-olive">The studio</p>
            <h2 id="studio-title" className="heading-1 mt-6 text-graphite">
              More than a surface.
              <br />
              <em>A feeling that stays.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8 lg:pt-16">
            <p className="body-1 text-graphite">
              Sri Sudhakar Tiles Studio is a tiles and surfaces showroom in Srinivasa Nagar, Proddatur. We help homeowners,
              builders and designers find floors and walls that suit the way a room will actually be lived in.
            </p>
            <p className="body-3 text-ink-soft">
              Bring your plan, a photo of your room or simply an idea. We will lay out options side by side, talk through
              finishes and sizes, and help you work out how much you need.
            </p>
            <TextLink href="/about" className="mt-2 text-graphite">
              About the studio
            </TextLink>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-12 md:mt-24 gap-4 md:gap-6">
          <ImageReveal className="relative col-span-12 aspect-[4/3] md:col-span-7 md:aspect-[16/11]">
            <Photo name="bathMarble" sizes="(min-width: 768px) 58vw, 100vw" />
          </ImageReveal>
          <div className="col-span-8 col-start-5 flex flex-col gap-6 md:col-span-4 md:col-start-9 md:pt-24">
            <ImageReveal delay={0.15} className="relative aspect-[3/4]">
              <Photo name="texGraphiteStone" sizes="(min-width: 768px) 33vw, 66vw" />
            </ImageReveal>
            <Reveal delay={0.2}>
              <p className="caption-5 text-ink-soft">
                Marble look walls, stone look floors. Illustrative photography.
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
