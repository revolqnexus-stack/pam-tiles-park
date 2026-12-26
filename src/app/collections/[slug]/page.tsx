import { Calculator, Layers } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/products/product-card";
import { ProductEnquiry } from "@/components/products/product-enquiry";
import { PendingNote, SampleBadge } from "@/components/ui/badges";
import { Photo } from "@/components/ui/photo";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { brandName } from "@/data/brands";
import { collectionName, finishName, spaceName } from "@/data/categories";
import { getImage, imageUrl } from "@/data/images";
import { getProduct, getProducts, getRelatedProducts } from "@/lib/catalogue";
import { formatSizeWithFeet, siteUrl } from "@/lib/format";
import { productLine } from "@/lib/whatsapp";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Surface not found" };
  const image = product.image.startsWith("http") ? product.image : imageUrl(product.image, 1200);
  return {
    title: product.name,
    description: `${product.name}: ${product.appearance.toLowerCase()} in a ${finishName(product.finish).toLowerCase()} finish. ${product.description}`,
    alternates: { canonical: `/collections/${product.slug}` },
    openGraph: { title: product.name, description: product.description, images: [{ url: image, width: 1200, alt: getImage(product.image, product.name).alt }] },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

function ProductDetailSkeleton() {
  return (
    <div aria-hidden className="mx-auto grid max-w-[90rem] gap-12 px-6 pt-32 pb-24 md:pt-40 lg:grid-cols-12 lg:px-12">
      <div className="aspect-[4/5] animate-pulse bg-stone/60 lg:col-span-7" />
      <div className="flex flex-col gap-4 lg:col-span-5">
        <div className="h-3 w-1/4 animate-pulse bg-stone/60" />
        <div className="h-12 w-3/4 animate-pulse bg-stone/60" />
        <div className="h-20 animate-pulse bg-stone/40" />
      </div>
    </div>
  );
}

async function ProductDetail({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product, 3);
  const all = await getProducts();
  const brand = brandName(product.brandId);
  const line = productLine(product, siteUrl());

  const details: [string, string][] = [
    ["Collection", collectionName(product.category)],
    ["Appearance", product.appearance],
    ["Finish", finishName(product.finish)],
    ["Size", product.size ? formatSizeWithFeet(product.size) : "On request"],
    ["Suggested use", product.usage],
    ["Suitable for", product.spaces.map(spaceName).join(", ")],
    ["Brand", brand ?? "Confirmed in the showroom"],
    ["Reference", product.referenceCode ?? "Assigned when catalogued"],
  ];

  const tileParam = product.size ? `&tile=${product.size.lengthMm}x${product.size.widthMm}` : "";

  return (
    <article className="pb-24 lg:pb-24">
      <div className="mx-auto max-w-[90rem] px-6 pt-32 md:pt-40 lg:px-12">
        <nav aria-label="Breadcrumb" className="py-6">
          <ol className="flex flex-wrap items-center gap-2 caption-4 uppercase tracking-[0.14em] text-ink-soft">
            <li>
              <Link href="/collections" className="link-line hover:text-graphite">
                Collections
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`/collections?category=${product.category}`} className="link-line hover:text-graphite">
                {collectionName(product.category)}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-graphite">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-4 md:gap-6 lg:col-span-7">
            <ImageReveal className="relative aspect-[4/5] bg-stone md:aspect-[5/6]">
              <Photo name={product.image} alt={getImage(product.image, product.name).alt} priority sizes="(min-width: 1024px) 55vw, 100vw" />
              {product.isDemo && <SampleBadge className="absolute top-4 left-4" />}
            </ImageReveal>
            <ImageReveal delay={0.1} className="relative aspect-[4/3] bg-stone">
              <Photo name={product.roomImage} alt={getImage(product.roomImage, product.name).alt} sizes="(min-width: 1024px) 55vw, 100vw" />
              <span className="absolute bottom-3 left-3 bg-graphite/80 px-2 py-1 caption-5 text-chalk/85">
                Illustrative room with a similar surface
              </span>
            </ImageReveal>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-36">
              <Reveal>
                <p className="eyebrow text-olive">{collectionName(product.category)}</p>
                <h1 className="heading-1 mt-4 text-graphite">{product.name}</h1>
                <p className="body-1 mt-6 text-graphite">{product.description}</p>
                {product.isDemo && (
                  <PendingNote className="mt-6">
                    Illustrative sample. The showroom will confirm the exact product, brand and specification.
                  </PendingNote>
                )}
              </Reveal>

              <Reveal delay={0.1}>
                <dl className="mt-12 border-t border-line">
                  {details.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-4">
                      <dt className="body-6 text-ink-soft">{k}</dt>
                      <dd className="body-5">{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-12">
                  <h2 className="eyebrow text-ink-soft">Technical specifications</h2>
                  {product.specifications.length > 0 ? (
                    <dl className="mt-4 border-t border-line">
                      {product.specifications.map((s) => (
                        <div key={s.label} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-4">
                          <dt className="body-6 text-ink-soft">{s.label}</dt>
                          <dd className="body-5">{s.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="body-6 mt-4 text-ink-soft">
                      Water absorption, slip rating and thickness are shared once verified with the manufacturer. Ask us for the
                      data sheet.
                    </p>
                  )}
                </div>

                <div className="mt-12 bg-chalk p-6 md:p-8">
                  <h2 className="heading-4">Interested in this surface?</h2>
                  <p className="body-6 mt-2 text-ink-soft">
                    Send us a WhatsApp message with this product included. We will reply with availability and pricing.
                  </p>
                  <div className="mt-6 flex flex-col gap-4">
                    <ProductEnquiry product={line} slug={product.slug} />
                    <WishlistButton slug={product.slug} name={product.name} variant="full" className="w-full" />
                  </div>
                  <div className="mt-6 grid gap-2 border-t border-line pt-6 sm:grid-cols-2">
                    <Link href={`/my-space?surface=${product.slug}`} className="group inline-flex min-h-11 items-center gap-2 body-5 hover:text-olive">
                      <Layers aria-hidden className="size-4" strokeWidth={1.5} />
                      <span className="link-line">Try it in My Space</span>
                    </Link>
                    <Link href={`/tile-calculator?surface=${product.slug}${tileParam}`} className="group inline-flex min-h-11 items-center gap-2 body-5 hover:text-olive">
                      <Calculator aria-hidden className="size-4" strokeWidth={1.5} />
                      <span className="link-line">Calculate quantity</span>
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mx-auto mt-24 max-w-[90rem] border-t border-line px-6 pt-24 lg:px-12">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-olive">You may also like</p>
              <h2 id="related-title" className="heading-2 mt-4">
                Related surfaces
              </h2>
            </div>
            <Link href="/collections" className="link-line hidden min-h-11 items-center button-sm uppercase tracking-[0.14em] sm:inline-flex">
              All collections
            </Link>
          </div>
          <ul className="mt-12 grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} index={all.findIndex((x) => x.id === p.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
