/**
 * Uploaded photos are stored at fixed widths, because R2 does not resize.
 * The main URL is always the largest, "<base>-1600.webp"; the image loader
 * swaps in a smaller sibling for small screens.
 */
export const VARIANT_WIDTHS = [480, 960, 1600] as const;

const VARIANT_RE = /-(480|960|1600)\.webp$/;

export function variantKey(base: string, width: number) {
  return `${base}-${width}.webp`;
}

/** Smallest stored variant at least as wide as requested, else the largest */
export function pickVariant(src: string, width: number): string {
  if (!VARIANT_RE.test(src)) return src;
  const w = VARIANT_WIDTHS.find((v) => v >= width) ?? VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1];
  return src.replace(VARIANT_RE, `-${w}.webp`);
}
