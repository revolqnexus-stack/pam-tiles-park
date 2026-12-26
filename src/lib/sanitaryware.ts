/**
 * Jaquar sanitaryware catalogue, built from the client's catalogue export by
 * scripts/build-sanitaryware.py. Prices are stripped at build time and must
 * never be shown: customers ask for the price on WhatsApp.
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
  category: FittingCategoryId;
  series: string | null;
  name: string;
  code: string;
  alsoAvailable: string[];
  description: string;
  specs: { label: string; value: string }[];
  images: FittingImage[];
};

export const sanitarywareBrand = data.brand;

export const fittingCategories = data.categories as { id: FittingCategoryId; name: string }[];

const order = new Map(fittingCategories.map((c, i) => [c.id, i]));

/** Everyday pieces first (basins, WCs, faucets), large installations last */
export const fittings = (data.products as Fitting[]).slice().sort((a, b) => order.get(a.category)! - order.get(b.category)!);

export function fittingCategoryName(id: FittingCategoryId): string {
  return fittingCategories.find((c) => c.id === id)?.name ?? id;
}

export function getFitting(slug: string): Fitting | undefined {
  return fittings.find((f) => f.slug === slug);
}

export function relatedFittings(f: Fitting, count = 4): Fitting[] {
  const same = fittings.filter((x) => x.id !== f.id && x.category === f.category);
  const series = f.series ? same.filter((x) => x.series === f.series) : [];
  const rest = same.filter((x) => !series.includes(x));
  return [...series, ...rest].slice(0, count);
}

/** Full display name: series first when the product name does not already carry it. */
export function fittingTitle(f: Fitting): string {
  if (f.series && !f.name.toLowerCase().includes(f.series.toLowerCase())) return `${f.series} ${f.name}`;
  return f.name;
}
