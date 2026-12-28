import type { Metadata } from "next";
import { FloorPreview } from "@/components/hero/floor-preview";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Floor preview",
  description: "Swap the floor in a furnished room between marble, stone and cement looks to compare them at full scale.",
  alternates: { canonical: "/floor-preview" },
};

export default function FloorPreviewPage() {
  return (
    <>
      <PageIntro
        eyebrow="Floor preview"
        title="Try a floor in a real room."
        intro="Pick a swatch to lay it across the living room. Each tile is shown at its listed size, so the joints read as they would at home."
      />
      <section aria-label="Floor preview" className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
        <FloorPreview />
      </section>
    </>
  );
}
