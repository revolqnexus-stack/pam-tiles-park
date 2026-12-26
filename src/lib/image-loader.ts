"use client";

import { pickVariant } from "./storage/variants";

type LoaderArgs = { src: string; width: number; quality?: number };

/**
 * Image loader for next/image.
 * - Unsplash URLs are resized and compressed by the Unsplash (imgix) CDN.
 * - Local files and blob/data URLs are returned unchanged.
 * Swap or extend this when product photos move to Supabase Storage or R2.
 */
export default function imageLoader({ src, width, quality }: LoaderArgs): string {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 72));
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    return url.toString();
  }
  // Uploads stored at fixed widths (see lib/storage/variants.ts)
  return pickVariant(src, width);
}
