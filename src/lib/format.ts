import type { ProductSize } from "@/types/product";

/** "1600 × 800 mm" */
export function formatSize(size: ProductSize): string {
  return `${size.lengthMm} × ${size.widthMm} mm`;
}

/** "1600 × 800 mm (approx. 5.2 × 2.6 ft)" */
export function formatSizeWithFeet(size: ProductSize): string {
  const ft = (mm: number) => (mm / 304.8).toFixed(1).replace(/\.0$/, "");
  return `${formatSize(size)} (approx. ${ft(size.lengthMm)} × ${ft(size.widthMm)} ft)`;
}

export function sizeKey(size: ProductSize | null): string {
  return size ? `${size.lengthMm}x${size.widthMm}` : "unknown";
}

export function formatNumber(value: number, digits = 2): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

/** Catalogue index, e.g. 3 → "No. 03" */
export function catalogueIndex(index: number): string {
  return `No. ${String(index + 1).padStart(2, "0")}`;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
