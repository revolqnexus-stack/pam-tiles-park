import { MapEmbed } from "@/components/showroom/map-embed";
import { ShowroomDetails } from "@/components/showroom/showroom-details";
import { Photo } from "@/components/ui/photo";
import { ImageReveal, Reveal } from "@/components/ui/reveal";

export function ShowroomSection() {
  return (
    <section aria-labelledby="showroom-title" className="on-dark bg-graphite text-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <div className="grid gap-12 md:gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow section-no text-stone">Visit the showroom</p>
              <h2 id="showroom-title" className="heading-1 mt-6">
                Come see the surfaces <em>in person.</em>
              </h2>
              <p className="body-3 mt-6 max-w-md text-chalk/75">
                Colour, texture and sheen are best judged in daylight, under your hand. Bring your measurements or a photo
                of your room and we will lay out options for you.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 md:mt-12">
              <ShowroomDetails tone="dark" />
            </Reveal>
          </div>

          {/* Map first on phones, where it is most useful right after the address */}
          <div className="grid gap-4 md:gap-6 lg:col-span-6 lg:col-start-7">
            <ImageReveal className="relative order-last aspect-[4/3] lg:order-none">
              <Photo name="livingTerrace" sizes="(min-width: 1024px) 45vw, 92vw" />
              <span className="absolute bottom-3 left-3 bg-graphite/80 px-2 py-1 caption-5 text-chalk/80">
                Illustrative interior. Showroom photography to follow.
              </span>
            </ImageReveal>
            <Reveal delay={0.1}>
              <MapEmbed className="aspect-[4/3] sm:aspect-[16/9]" />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
