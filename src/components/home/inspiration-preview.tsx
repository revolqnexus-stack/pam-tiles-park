import { Gallery, type GalleryItem } from "@/components/inspiration/gallery";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";

export function InspirationPreview({ items }: { items: GalleryItem[] }) {
  return (
    <section aria-labelledby="inspiration-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-24 lg:px-12">
        <SectionHeading
          eyebrow="Inspiration"
          title={
            <span id="inspiration-title">
              Find the feeling.
              <br />
              Then find the surface.
            </span>
          }
          intro="Rooms we admire, paired with surfaces that create a similar mood. Tap any image for details."
          action={<ButtonLink href="/inspiration" variant="outline">See all inspiration</ButtonLink>}
        />
        <div className="mt-16">
          <Gallery items={items} />
        </div>
      </div>
    </section>
  );
}
