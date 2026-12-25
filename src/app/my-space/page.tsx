import type { Metadata } from "next";
import { Suspense } from "react";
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
    </>
  );
}
