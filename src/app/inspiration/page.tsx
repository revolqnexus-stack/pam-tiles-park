import type { Metadata } from "next";
import { InspirationBrowser } from "@/components/inspiration/inspiration-browser";
import { PendingNote } from "@/components/ui/badges";
import { ButtonLink } from "@/components/ui/button";
import { PageIntro } from "@/components/ui/page-intro";
import { getGalleryItems } from "@/lib/inspiration";

export const metadata: Metadata = {
  title: "Inspiration",
  description: "Living rooms, kitchens, bathrooms, bedrooms, exteriors and commercial interiors, each paired with surfaces that create a similar mood.",
  alternates: { canonical: "/inspiration" },
};

export default async function InspirationPage() {
  const items = await getGalleryItems();
  return (
    <>
      <PageIntro
        eyebrow="Inspiration"
        title={
          <>
            Find the feeling.
            <br />
            Then find the surface.
          </>
        }
        intro="New Kerala style homes and rooms we admire, from sloped roof villas to quiet bedrooms. Open any image to see surfaces with a similar character."
        aside={<PendingNote>Illustrative photography from Unsplash. These are not projects completed by the showroom.</PendingNote>}
      />
      <section aria-label="Gallery" className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
        <InspirationBrowser items={items} />
        <div className="mt-24 flex flex-col items-start justify-between gap-8 border-t border-line pt-12 md:flex-row md:items-center">
          <p className="heading-3 max-w-xl">Seen a look you love? Bring the photo to the showroom.</p>
          <ButtonLink href="/showroom" variant="solid">
            Plan your visit
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
