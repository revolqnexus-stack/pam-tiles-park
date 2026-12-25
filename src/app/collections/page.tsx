import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogueBrowser } from "@/components/collections/catalogue-browser";
import { PendingNote } from "@/components/ui/badges";
import { PageIntro } from "@/components/ui/page-intro";
import { ProductGridSkeleton } from "@/components/products/product-grid-skeleton";
import { getProducts } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Browse marble look, stone look, wood look, concrete, large format, bathroom wall and outdoor tiles. Filter by room, finish and size.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const products = await getProducts();
  const hasDemo = products.some((p) => p.isDemo);

  return (
    <>
      <PageIntro
        eyebrow="Collections"
        title="Every surface, considered."
        intro="Filter by room, look, finish and size. Save the ones you like, then ask us about them on WhatsApp or see them in the showroom."
        aside={
          hasDemo ? (
            <PendingNote>
              This is an illustrative sample catalogue. Names, sizes and images represent common tile types, not confirmed
              showroom stock. Prices are shared in the showroom or on request.
            </PendingNote>
          ) : null
        }
      />
      <section aria-label="Catalogue" className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
        <Suspense fallback={<ProductGridSkeleton />}>
          <CatalogueBrowser products={products} />
        </Suspense>
      </section>
    </>
  );
}
