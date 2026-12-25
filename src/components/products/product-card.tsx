import Link from "next/link";
import { SampleBadge } from "@/components/ui/badges";
import { Photo } from "@/components/ui/photo";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { brandName } from "@/data/brands";
import { collectionName, finishName } from "@/data/categories";
import { formatSize } from "@/lib/format";
import type { Product } from "@/types/product";

type Props = {
  product: Product;
  index?: number;
  sizes?: string;
  priority?: boolean;
};

/**
 * Catalogue entry. Shows the material close up, revealing the surface in a
 * room on hover. The whole card is one link; the save button sits on top.
 */
export function ProductCard({ product, index, sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw", priority }: Props) {
  const brand = brandName(product.brandId);
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone">
        <Photo
          name={product.image}
          alt={`${product.name}, ${product.appearance.toLowerCase()}`}
          sizes={sizes}
          priority={priority}
          className="transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.04]"
        />
        <Photo
          name={product.roomImage}
          alt=""
          sizes={sizes}
          className="opacity-0 transition-opacity duration-700 ease-soft group-hover:opacity-100"
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          {product.isDemo ? <SampleBadge /> : <span />}
        </div>
        <div className="absolute top-3 right-3 z-10">
          <WishlistButton slug={product.slug} name={product.name} />
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-6">
        <div className="flex items-baseline justify-between gap-4 caption-4 uppercase tracking-[0.14em] text-ink-soft">
          <span>{collectionName(product.category)}</span>
          {typeof index === "number" && <span>{`No. ${String(index + 1).padStart(2, "0")}`}</span>}
        </div>
        <h3 className="heading-4 mt-2 text-graphite">
          <Link href={`/collections/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {product.name}
          </Link>
        </h3>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 body-6">
          <dt className="text-ink-soft">Finish</dt>
          <dd>{finishName(product.finish)}</dd>
          {product.size && (
            <>
              <dt className="text-ink-soft">Size</dt>
              <dd>{formatSize(product.size)}</dd>
            </>
          )}
          {brand && (
            <>
              <dt className="text-ink-soft">Brand</dt>
              <dd>{brand}</dd>
            </>
          )}
          {product.referenceCode && (
            <>
              <dt className="text-ink-soft">Ref.</dt>
              <dd>{product.referenceCode}</dd>
            </>
          )}
        </dl>
        <span className="mt-6 inline-flex items-center gap-2 button-sm uppercase tracking-[0.14em] text-graphite">
          <span className="link-line group-hover:after:origin-left group-hover:after:scale-x-100">View details</span>
          <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </article>
  );
}
