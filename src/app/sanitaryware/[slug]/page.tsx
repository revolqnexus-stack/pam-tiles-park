import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { FittingCard } from "@/components/sanitaryware/fitting-card";
import { ButtonLink } from "@/components/ui/button";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { siteUrl } from "@/lib/format";
import { fittingCategoryName, fittingTitle, relatedFittings, staticFittings } from "@/lib/sanitaryware";
import { getFittingBySlug, getFittings } from "@/lib/sanitaryware-data";
import { fittingPriceUrl } from "@/lib/whatsapp";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  // New Admin items render on first visit; the bundled ones are prebuilt
  const all = await getFittings();
  return (all.length ? all : staticFittings).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await getFittingBySlug((await params).slug);
  if (!f) return { title: "Product not found" };
  const title = `${f.brand} ${fittingTitle(f)}`;
  return {
    title,
    description: `${title} (${f.code}). ${f.description || fittingCategoryName(f.category)}. Ask the price on WhatsApp.`.slice(0, 300),
    alternates: { canonical: `/sanitaryware/${f.slug}` },
    openGraph: { title, images: [{ url: f.images[0].src, alt: title }] },
  };
}

export default function FittingPage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden className="mx-auto aspect-[5/4] max-w-[90rem] animate-pulse bg-stone/40" />}>
      <FittingDetail params={params} />
    </Suspense>
  );
}

async function FittingDetail({ params }: Props) {
  const f = await getFittingBySlug((await params).slug);
  if (!f) notFound();

  const title = fittingTitle(f);
  const category = fittingCategoryName(f.category);
  const related = relatedFittings(await getFittings(), f, 4);
  const base = siteUrl();
  const priceUrl = fittingPriceUrl({ ...f, category }, f.brand, base);

  const rows: [string, string][] = [
    ["Brand", f.brand],
    ["Category", category],
    ...(f.series ? ([["Series", f.series]] as [string, string][]) : []),
    ["Code", f.code],
    ...f.specs.map((s) => [s.label, s.value] as [string, string]),
  ];

  return (
    <article className="pb-24">
      <div className="mx-auto max-w-[90rem] px-6 pt-32 md:pt-40 lg:px-12">
        <nav aria-label="Breadcrumb" className="py-6">
          <ol className="flex flex-wrap items-center gap-2 caption-4 uppercase tracking-[0.14em] text-ink-soft">
            <li>
              <Link href="/sanitaryware" className="link-line hover:text-graphite">
                Sanitaryware
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`/sanitaryware?category=${f.category}`} className="link-line hover:text-graphite">
                {category}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-graphite">
              {f.code}
            </li>
          </ol>
        </nav>

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            {f.images.map((img, i) => (
              <ImageReveal
                key={img.src}
                delay={i * 0.1}
                className={`relative overflow-hidden rounded-2xl ${img.kind === "photo" ? "bg-stone" : "bg-white ring-1 ring-line/70"} ${
                  i === 0 ? "aspect-square md:aspect-[5/4]" : "aspect-[4/3]"
                }`}
              >
                <Image
                  src={img.src}
                  alt={`${f.brand} ${title}${i > 0 ? ", second view" : ""}`}
                  width={img.w}
                  height={img.h}
                  priority={i === 0}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className={`absolute inset-0 size-full ${img.kind === "photo" ? "object-cover" : "object-contain p-8 md:p-12"}`}
                />
              </ImageReveal>
            ))}
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-36">
              <Reveal>
                <p className="eyebrow text-olive">
                  {f.brand} · {category}
                </p>
                <h1 className="heading-2 mt-4 text-graphite text-balance md:heading-1">{title}</h1>
                <p className="mt-4 font-mono caption-1 tracking-wide text-ink-soft">{f.code}</p>
                {f.description && <p className="body-3 mt-6 text-graphite text-pretty">{f.description}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href={priceUrl} variant="olive" icon={<WhatsAppIcon className="size-4" />}>
                    Ask price on WhatsApp
                  </ButtonLink>
                  <ButtonLink href="/showroom" variant="outline">
                    See it in the showroom
                  </ButtonLink>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <dl className="mt-12 border-t border-line">
                  {rows.map(([k, v], i) => (
                    <div key={`${k}-${i}`} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-4">
                      <dt className="body-6 text-ink-soft">{k}</dt>
                      <dd className="body-5 tabular-nums">{v}</dd>
                    </div>
                  ))}
                  {f.alsoAvailable.length > 0 && (
                    <div className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-4">
                      <dt className="body-6 text-ink-soft">Also available</dt>
                      <dd className="flex flex-wrap gap-2">
                        {f.alsoAvailable.map((c) => (
                          <span key={c} className="rounded-full bg-stone/50 px-2.5 py-1 font-mono caption-5">
                            {c}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
                <p className="caption-5 mt-4 text-ink-soft">
                  Details from the {f.brand} customer guide. Prices change, so the showroom confirms the rate and stock when you ask.
                </p>
              </Reveal>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-24">
            <div className="flex items-end justify-between gap-6">
              <h2 id="related" className="heading-3">
                More {category.toLowerCase()}
              </h2>
              <Link href={`/sanitaryware?category=${f.category}`} className="link-line button-sm uppercase tracking-[0.14em]">
                View all
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {related.map((r) => (
                <li key={r.id}>
                  <FittingCard fitting={r} siteUrl={base} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
