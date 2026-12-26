import type { Metadata } from "next";
import { Suspense } from "react";
import { BathroomPlanner } from "@/components/visualizer/bathroom-planner";
import { MySpace } from "@/components/visualizer/my-space";
import { PageIntro } from "@/components/ui/page-intro";
import { getProducts } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "My Space visualiser",
  description: "Upload a photo of your room, outline the floor and preview different tile surfaces on it. A prototype planning tool.",
  alternates: { canonical: "/my-space" },
};

export default async function MySpacePage() {
  const products = await getProducts();
  return (
    <>
      <PageIntro
        eyebrow="My Space · Prototype"
        title="See a surface in your own room."
        intro="Upload a photo, outline the floor and try surfaces on it. Compare two side by side, save the ones you like and ask us for a quote."
        aside={
          <div className="border border-line bg-chalk p-4">
            <p className="title-4">How this prototype works</p>
            <p className="body-6 mt-2 text-ink-soft">
              You mark the floor by hand and the tile pattern is projected onto that outline in your browser. It does not
              detect furniture or walls, so anything inside the outline is covered. Use it as a guide to mood and scale; see
              the real tiles in the showroom before you decide.
            </p>
          </div>
        }
      />
      <section aria-label="Visualiser" className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
        <Suspense fallback={<div aria-hidden className="aspect-[4/3] animate-pulse bg-stone/40 lg:w-2/3" />}>
          <MySpace products={products} />
        </Suspense>
      </section>
      <section id="bathroom" aria-labelledby="bathroom-title" className="scroll-mt-32 bg-ivory">
        <div className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
          <p className="eyebrow text-olive">Bathroom planner</p>
          <h2 id="bathroom-title" className="heading-2 mt-4 max-w-2xl text-balance">
            Plan the whole bathroom. <em>Floor, walls and fittings.</em>
          </h2>
          <p className="body-6 mt-4 max-w-xl text-ink-soft">
            Pick a floor and a wall tile, choose how high to tile, then add a Jaquar WC, basin and mixer. The tile count updates for your room size.
          </p>
          <div className="mt-10">
            <BathroomPlanner products={products} />
          </div>
        </div>
      </section>
    </>
  );
}
