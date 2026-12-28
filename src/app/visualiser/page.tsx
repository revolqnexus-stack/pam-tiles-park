import type { Metadata } from "next";
import { RoomVisualiser } from "@/components/visualizer/room-visualiser";
import { PageIntro } from "@/components/ui/page-intro";

export const metadata: Metadata = {
  title: "Room visualiser (beta)",
  description:
    "Upload a photo of your room. The floor is found automatically and tiled at real size, under your room's own light.",
  alternates: { canonical: "/visualiser" },
  // Beta: kept out of search until it is validated on customer photos
  robots: { index: false, follow: false },
};

export default function VisualiserPage() {
  return (
    <>
      <PageIntro
        eyebrow="Room visualiser · Beta"
        title="Your room, with a new floor."
        intro="Upload a photo. We find the floor, keep your furniture in front and lay the tile at its real size under the room's own light."
        aside={
          <div className="border border-line bg-chalk p-4">
            <p className="title-4">What happens to your photo</p>
            <p className="body-6 mt-2 text-ink-soft">
              It is sent to our analysis service, processed in memory and not
              stored. Tile sizes are approximate because a single photo cannot
              measure a room exactly. See the real tile in the showroom before
              you decide.
            </p>
          </div>
        }
      />
      <section
        aria-label="Visualiser"
        className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12"
      >
        <RoomVisualiser />
      </section>
    </>
  );
}
