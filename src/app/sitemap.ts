import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalogue";
import { siteUrl } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const products = await getProducts();
  const pages = ["", "/collections", "/inspiration", "/about", "/showroom", "/my-space", "/tile-calculator", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...products.map((p) => ({ url: `${base}/collections/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
