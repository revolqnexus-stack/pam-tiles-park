import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalogue";
import { siteUrl } from "@/lib/format";
import { getFittings } from "@/lib/sanitaryware-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [products, fittings] = await Promise.all([getProducts(), getFittings()]);
  const pages = ["", "/collections", "/sanitaryware", "/inspiration", "/kerala", "/about", "/showroom", "/my-space", "/scan", "/tile-calculator", "/privacy", "/terms", "/credits"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...products.map((p) => ({ url: `${base}/collections/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...fittings.map((f) => ({ url: `${base}/sanitaryware/${f.slug}`, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
