import type { Metadata } from "next";
import { Suspense } from "react";
import { TileCalculator } from "@/components/calculator/tile-calculator";
import { PageIntro } from "@/components/ui/page-intro";
import { getProducts } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Tile calculator",
  description: "Estimate how many tiles you need. Enter room and tile sizes in feet, metres, centimetres or millimetres, with a wastage allowance.",
  alternates: { canonical: "/tile-calculator" },
};

export default async function TileCalculatorPage() {
  const products = await getProducts();
  return (
    <>
      <PageIntro
        eyebrow="Tile calculator"
        title="Know how many tiles you need."
        intro="Enter your room and tile sizes in any unit. We add a wastage allowance for cuts and breakage, then round up to whole tiles."
      />
      <section aria-label="Calculator" className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
        <Suspense fallback={<div aria-hidden className="h-[40rem] animate-pulse bg-stone/40" />}>
          <TileCalculator products={products} />
        </Suspense>
      </section>
    </>
  );
}
