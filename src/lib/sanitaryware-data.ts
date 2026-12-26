import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { staticFittings, type Fitting, type FittingCategoryId, type FittingImage } from "./sanitaryware";
import { isSupabaseConfigured } from "./supabase/config";
import { createPublicClient } from "./supabase/server";

type FittingRow = {
  id: string;
  legacy_id: string | null;
  slug: string;
  brand: string;
  category: FittingCategoryId;
  series: string | null;
  name: string;
  code: string;
  also_available: string[] | null;
  description: string | null;
  specs: { label: string; value: string }[] | null;
  images: FittingImage[] | null;
  trending: boolean;
};

function fromRow(r: FittingRow): Fitting {
  return {
    id: r.legacy_id ?? r.id,
    slug: r.slug,
    brand: r.brand,
    category: r.category,
    series: r.series,
    name: r.name,
    code: r.code,
    alsoAvailable: r.also_available ?? [],
    description: r.description ?? "",
    specs: r.specs ?? [],
    images: r.images?.length ? r.images : [{ src: "/sanitaryware/placeholder.webp", w: 960, h: 960, kind: "cutout" }],
    trending: r.trending,
  };
}

/**
 * Published sanitaryware. Reads the fittings table when Supabase is set up
 * and the table has rows; otherwise (or on any error) the bundled Jaquar
 * import, so the page is never empty. Admin saves refresh the "fittings" tag.
 */
export async function getFittings(): Promise<Fitting[]> {
  "use cache";
  cacheTag("fittings");
  cacheLife("hours");

  if (!isSupabaseConfigured() || process.env.CATALOGUE_SOURCE !== "supabase") return staticFittings;
  const supabase = createPublicClient();
  if (!supabase) return staticFittings;

  const { data, error } = await supabase
    .from("fittings")
    .select("id, legacy_id, slug, brand, category, series, name, code, also_available, description, specs, images, trending")
    .eq("published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[sanitaryware] Falling back to the bundled catalogue:", error.message);
    return staticFittings;
  }
  if (!data || data.length === 0) return staticFittings;
  return (data as FittingRow[]).map(fromRow);
}

export async function getFittingBySlug(slug: string): Promise<Fitting | undefined> {
  return (await getFittings()).find((f) => f.slug === slug);
}
