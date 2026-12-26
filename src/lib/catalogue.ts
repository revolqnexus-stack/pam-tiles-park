import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { demoProducts } from "@/data/demo-products";
import type { CollectionId, FinishId, Product, SpaceId } from "@/types/product";
import { shouldUseSupabaseCatalogue } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/server";

/** Shape of a row in the `products` table (see supabase/migrations). */
type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category_id: CollectionId;
  collections: CollectionId[] | null;
  appearance: string | null;
  finish: FinishId;
  length_mm: number | null;
  width_mm: number | null;
  brand_id: string | null;
  reference_code: string | null;
  spaces: SpaceId[] | null;
  usage: string | null;
  description: string | null;
  specifications: { label: string; value: string }[] | null;
  image_url: string;
  room_image_url: string | null;
  featured: boolean;
  trending?: boolean | null;
  is_demo: boolean;
};

function fromRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category_id,
    collections: row.collections?.length ? row.collections : [row.category_id],
    appearance: row.appearance ?? "",
    finish: row.finish,
    size: row.length_mm && row.width_mm ? { lengthMm: row.length_mm, widthMm: row.width_mm } : null,
    brandId: row.brand_id,
    referenceCode: row.reference_code,
    spaces: row.spaces ?? [],
    usage: row.usage ?? "",
    description: row.description ?? "",
    specifications: row.specifications ?? [],
    image: row.image_url,
    roomImage: row.room_image_url ?? row.image_url,
    featured: row.featured,
    trending: Boolean(row.trending),
    isDemo: row.is_demo,
  };
}

/**
 * All published products. Uses Supabase when CATALOGUE_SOURCE=supabase,
 * otherwise the illustrative demo catalogue. Falls back to demo data if the
 * database cannot be reached so the public site never breaks.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  if (!shouldUseSupabaseCatalogue()) return demoProducts;

  const supabase = createPublicClient();
  if (!supabase) return demoProducts;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });

  if (error || !data) {
    console.error("[catalogue] Falling back to demo products:", error?.message);
    return demoProducts;
  }
  return (data as ProductRow[]).map(fromRow);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const products = await getProducts();
  const score = (p: Product) =>
    (p.category === product.category ? 3 : 0) +
    p.collections.filter((c) => product.collections.includes(c)).length +
    p.spaces.filter((s) => product.spaces.includes(s)).length;
  return products
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ p }) => p);
}

export async function getProductsBySlugs(slugs: string[]): Promise<Product[]> {
  const products = await getProducts();
  return slugs.map((s) => products.find((p) => p.slug === s)).filter((p): p is Product => Boolean(p));
}
