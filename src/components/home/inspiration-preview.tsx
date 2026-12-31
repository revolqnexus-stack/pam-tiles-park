import { Gallery, type GalleryItem } from "@/components/inspiration/gallery";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

export function InspirationPreview({ items }: { items: GalleryItem[] }) {
  return (
    <section aria-labelledby="inspiration-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow="Inspiration"
          title={
            <span id="inspiration-title">
              Find the feeling.
              <br />
              <em>Then find the surface.</em>
            </span>
          }
          intro="New Kerala homes and rooms we admire, each paired with a catalogue surface of a similar look. Tap an image for details, or follow the surface beneath it."
          action={<ButtonLink href="/inspiration" variant="outline">See all inspiration</ButtonLink>}
        />
        <div className="mt-12 md:mt-16">
          <Gallery items={items} />
        </div>
      </div>
    </section>
  );
}
