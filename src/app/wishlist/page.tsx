import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/page-intro";
import { WishlistView } from "@/components/wishlist/wishlist-view";
import { getProducts } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Saved surfaces",
  description: "Your shortlist of tiles and surfaces, saved on this device.",
  robots: { index: false },
};

export default async function WishlistPage() {
  const products = await getProducts();
  return (
    <>
      <PageIntro eyebrow="Saved surfaces" title="Your shortlist." intro="Surfaces you have saved on this device. Bring the list to the showroom or send it to us." />
      <section className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
        <WishlistView products={products} />
      </section>
    </>
  );
}
