import Image, { type ImageProps } from "next/image";
import { getImage } from "@/data/images";

type PhotoProps = Omit<ImageProps, "src" | "alt" | "width" | "height"> & {
  name: string;
  alt?: string;
  /** Fill the parent (parent must be positioned and sized). Default true. */
  fill?: boolean;
};

/**
 * next/image wrapper for registry images. Fills its parent by default and
 * sits on a warm stone background while loading, so there is no layout shift
 * and no flash of white.
 */
export function Photo({ name, alt, fill = true, className = "", sizes = "100vw", ...rest }: PhotoProps) {
  const img = getImage(name, alt);
  const common = {
    src: img.src,
    alt: alt ?? img.alt,
    sizes,
    className: `photo-skeleton bg-stone object-cover ${className}`,
    ...rest,
  };
  return fill ? <Image {...common} alt={common.alt} fill /> : <Image {...common} alt={common.alt} width={img.width} height={img.height} />;
}
