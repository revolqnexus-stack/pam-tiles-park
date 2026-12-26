/**
 * Sanitaryware types and helpers. The live list comes from the fittings
 * table (see sanitaryware-data.ts); the bundled Jaquar import in
 * src/data/sanitaryware.json is the fallback and the seed for that table.
 * Prices are never stored or shown: customers ask on WhatsApp.
 */
import data from "@/data/sanitaryware.json";

export type FittingCategoryId =
  | "basins"
  | "wcs-bidets"
  | "faucets"
  | "showers"
  | "shower-enclosures"
  | "bathtubs"
  | "whirlpools"
  | "spas"
  | "sauna-steam";

export type FittingImage = { src: string; w: number; h: number; kind: "photo" | "cutout" };

export type Fitting = {
  id: string;
  slug: string;
  brand: string;
  category: FittingCategoryId;
  series: string | null;
  name: string;
  code: string;
  alsoAvailable: string[];
  description: string;
  specs: { label: string; value: string }[];
  images: FittingImage[];
  trending: boolean;
};

/** Default brand for the bundled import and new Admin entries */
export const sanitarywareBrand = data.brand;

export const fittingCategories = data.categories as { id: FittingCategoryId; name: string }[];

const order = new Map(fittingCategories.map((c, i) => [c.id, i]));

/** Showroom picks used as "trending" in the bundled data */
const STATIC_TRENDING = new Set(["p124", "p093", "p152", "p113", "p120", "p164", "p098", "p063"]);

/** Bundled Jaquar import: everyday pieces first, large installations last */
export const staticFittings: Fitting[] = (data.products as Omit<Fitting, "brand" | "trending">[])
  .map((f) => ({ ...f, brand: data.brand, trending: STATIC_TRENDING.has(f.id) }))
  .sort((a, b) => order.get(a.category)! - order.get(b.category)!);

export function fittingCategoryName(id: FittingCategoryId): string {
  return fittingCategories.find((c) => c.id === id)?.name ?? id;
}

export function relatedFittings(all: Fitting[], f: Fitting, count = 4): Fitting[] {
  const same = all.filter((x) => x.id !== f.id && x.category === f.category);
  const series = f.series ? same.filter((x) => x.series === f.series) : [];
  const rest = same.filter((x) => !series.includes(x));
  return [...series, ...rest].slice(0, count);
}

/** Full display name: series first when the product name does not already carry it. */
export function fittingTitle(f: Pick<Fitting, "series" | "name">): string {
  if (f.series && !f.name.toLowerCase().includes(f.series.toLowerCase())) return `${f.series} ${f.name}`;
  return f.name;
}
