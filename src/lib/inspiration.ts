import "server-only";
import type { GalleryItem } from "@/components/inspiration/gallery";
import { spaceName } from "@/data/categories";
import { getImage } from "@/data/images";
import { inspiration } from "@/data/inspiration";
import { getProducts } from "@/lib/catalogue";

/** Inspiration items with related product names resolved for the gallery. */
export async function getGalleryItems(limit?: number): Promise<(GalleryItem & { space: string })[]> {
  const products = await getProducts();
  const items = inspiration.map((item) => ({
    id: item.id,
    title: item.title,
    spaceName: spaceName(item.space),
    space: item.space,
    image: item.image,
    alt: getImage(item.image).alt,
    note: item.note,
    shape: item.shape,
    related: item.relatedProducts
      .map((slug) => products.find((p) => p.slug === slug))
      .filter((p) => p !== undefined)
      .map((p) => ({ slug: p.slug, name: p.name, image: p.image, isDemo: p.isDemo })),
  }));
  return typeof limit === "number" ? items.slice(0, limit) : items;
}
