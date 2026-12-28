import type { Metadata } from "next";
import { ScanAndFind } from "@/components/search/scan-and-find";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Scan and find",
  description:
    "Photograph a tile, basin or tap you like and see the closest tiles and Jaquar fittings at Sri Sudhakar Tiles Studio.",
  alternates: { canonical: "/scan" },
};

export default function ScanPage() {
  return (
    <>
      <PageIntro
        eyebrow="Scan and find"
        title="Saw a tile you liked? Find it here."
        intro="Take a photo of a tile, basin, tap or WC anywhere and we show the closest matches from our tiles and the Jaquar range."
      />
      <section
        aria-label="Scan and find"
        className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12"
      >
        <ScanAndFind />
      </section>
    </>
  );
}
