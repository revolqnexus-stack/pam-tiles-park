import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/inspiration/gallery";
import { PendingNote } from "@/components/ui/badges";
import { ButtonLink, TextLink } from "@/components/ui/button";
import { PageIntro } from "@/components/ui/page-intro";
import { Photo } from "@/components/ui/photo";
import { ImageReveal, Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { business } from "@/data/business";
import { chapters, journal, materials, type Chapter } from "@/data/kerala";
import { getProductsBySlugs } from "@/lib/catalogue";
import { getGalleryItems } from "@/lib/inspiration";

export const metadata: Metadata = {
  title: "Kerala Homes",
  description:
    "Kerala homes, nadumuttam courtyards, verandas and tropical bathrooms, and the tiles, sanitaryware and bath fittings that suit them. Inspiration from PAM Tiles Park and PAM Elegante.",
  alternates: { canonical: "/kerala" },
};

type GalleryData = Awaited<ReturnType<typeof getGalleryItems>>;

export default async function KeralaPage() {
  const gallery = await getGalleryItems();
  return (
    <>
      <PageIntro
        eyebrow="Kerala Homes"
        title={
          <>
            The Kerala house,
            <br />
            <em>old and new.</em>
          </>
        }
        intro="Courtyards, verandas, red floors and laterite walls, and the surfaces that carry their character into the homes being built today."
        aside={
          <PendingNote>
            Illustrative photography of heritage and contemporary homes (see Photo credits). These are not {business.name} projects.
          </PendingNote>
        }
      />

      {/* Chapter index */}
      <nav aria-label="Chapters" className="mx-auto max-w-[90rem] px-6 pb-8 lg:px-12">
        <ol className="flex flex-wrap gap-2">
          {chapters.map((c) => (
            <li key={c.id}>
              <Link href={`#${c.id}`} className="glass-pill title-4 inline-flex min-h-11 items-center gap-2 px-4 py-2">
                <span className="caption-4 font-mono text-ink-soft">{c.number}</span>
                {c.eyebrow}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      {chapters.map((c) => (
        <ChapterSection key={c.id} chapter={c} gallery={gallery} />
      ))}

      <section aria-labelledby="kerala-visit" className="on-dark bg-graphite text-chalk">
        <div className="mx-auto max-w-[90rem] px-6 py-24 lg:px-12">
          <Reveal>
            <p className="eyebrow text-stone">Bring the idea to the showroom</p>
            <h2 id="kerala-visit" className="heading-2 mt-4 max-w-2xl">
              Save what you like. <em className="text-stone">We will lay it out side by side.</em>
            </h2>
          </Reveal>
          <div className="mt-12 flex flex-col gap-4 sm:flex-row">
            <ButtonLink href="/collections" variant="light">
              Explore collections
            </ButtonLink>
            <ButtonLink href="/showroom" variant="outline-light">
              Visit a showroom
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

function ChapterHeading({ chapter: c }: { chapter: Chapter }) {
  return (
    <SectionHeading
      eyebrow={`${c.number} · ${c.eyebrow}`}
      title={
        <span id={`${c.id}-title`}>
          {c.title}
          <br />
          <em>{c.titleEm}</em>
        </span>
      }
      intro={c.intro}
    />
  );
}

async function ChapterSection({ chapter: c, gallery }: { chapter: Chapter; gallery: GalleryData }) {
  const shell = "mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12";

  if (c.kind === "gallery") {
    const items = c.items.map((id) => gallery.find((g) => g.id === id)).filter((g) => g !== undefined);
    return (
      <section id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-32 bg-ivory">
        <div className={shell}>
          <ChapterHeading chapter={c} />
          <div className="mt-12 md:mt-16">
            <Gallery items={items} />
          </div>
        </div>
      </section>
    );
  }

  if (c.kind === "materials") {
    return (
      <section id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-32 bg-chalk">
        <div className={shell}>
          <ChapterHeading chapter={c} />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 md:gap-6 lg:grid-cols-3">
            {materials.map((m, i) => (
              <Reveal as="li" key={m.name} delay={(i % 3) * 0.06}>
                <Link href={m.href} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-ivory ring-1 ring-line/70">
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone">
                    <Photo
                      name={m.image}
                      alt=""
                      sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                      className="transition-transform duration-[1400ms] ease-soft group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="title-2 text-graphite">{m.name}</h3>
                      <span className="caption-4 font-mono text-taupe">0{i + 1}</span>
                    </div>
                    <p className="body-6 text-pretty text-ink-soft">{m.story}</p>
                    <span className="link-line mt-auto w-fit button-sm uppercase tracking-[0.14em] text-graphite">{m.cta}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (c.kind === "journal") {
    return (
      <section id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-32 bg-ivory">
        <div className={shell}>
          <ChapterHeading chapter={c} />
          <ol className="mt-16 grid gap-12 md:grid-cols-3 md:gap-6">
            {journal.map((j, i) => (
              <Reveal as="li" key={j.title} delay={(i % 3) * 0.08} className="flex flex-col border-t border-graphite pt-6">
                <span className="caption-4 text-ink-soft">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="heading-4 mt-4">{j.title}</h3>
                <p className="body-6 mt-2 max-w-sm text-ink-soft">{j.body}</p>
                <TextLink href={j.href} className="mt-4 text-graphite">
                  {j.cta}
                </TextLink>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  // Split chapter: large photograph, text, and surfaces of a similar character
  const dark = c.tone === "dark";
  const surfaces = await getProductsBySlugs(c.surfaces);
  return (
    <section
      id={c.id}
      aria-labelledby={`${c.id}-title`}
      className={`scroll-mt-32 ${dark ? "on-dark bg-graphite text-chalk" : "bg-ivory"}`}
    >
      <div className={shell}>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className={`grid grid-cols-12 items-end gap-4 md:gap-6 lg:col-span-7 ${c.reverse ? "lg:order-2 lg:col-start-6" : ""}`}>
            <ImageReveal className="relative col-span-12 aspect-[4/5] overflow-hidden rounded-3xl md:col-span-9 md:aspect-[4/5]">
              <Photo name={c.image} sizes="(min-width: 1024px) 45vw, (min-width: 768px) 70vw, 100vw" />
            </ImageReveal>
            {c.detail && (
              <ImageReveal delay={0.15} className="relative col-span-6 aspect-square overflow-hidden rounded-2xl md:col-span-3 md:aspect-[3/4]">
                <Photo name={c.detail} sizes="(min-width: 768px) 20vw, 45vw" />
              </ImageReveal>
            )}
          </div>

          <div className={`flex flex-col lg:col-span-5 ${c.reverse ? "lg:order-1" : ""}`}>
            <Reveal>
              <p className={`eyebrow section-no ${dark ? "text-stone" : "text-olive"}`}>
                {c.number} · {c.eyebrow}
              </p>
              <h2 id={`${c.id}-title`} className="heading-2 mt-4 text-balance">
                {c.title} <em className={dark ? "text-stone" : ""}>{c.titleEm}</em>
              </h2>
              <p className={`body-3 mt-6 max-w-md text-pretty ${dark ? "text-chalk/80" : "text-ink-soft"}`}>{c.intro}</p>
            </Reveal>
            <Reveal delay={0.1} className="mt-6 flex flex-col gap-4">
              {c.body.map((p) => (
                <p key={p.slice(0, 24)} className={`body-6 max-w-md text-pretty ${dark ? "text-chalk/70" : "text-ink-soft"}`}>
                  {p}
                </p>
              ))}
            </Reveal>

            {surfaces.length > 0 && (
              <Reveal delay={0.16} className={`mt-10 border-t pt-6 ${dark ? "border-chalk/20" : "border-line"}`}>
                <p className={`eyebrow ${dark ? "text-chalk/60" : "text-ink-soft"}`}>Surfaces of a similar character</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {surfaces.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/collections/${p.slug}`} className="group flex min-h-11 items-center gap-4">
                        <span className="relative block size-12 shrink-0 overflow-hidden rounded-lg bg-stone">
                          <Photo name={p.image} alt="" sizes="48px" />
                        </span>
                        <span className="flex flex-col">
                          <span className="title-3 transition-colors duration-300 ease-soft group-hover:text-bronze">{p.name}</span>
                          <span className={`caption-5 ${dark ? "text-chalk/60" : "text-ink-soft"}`}>
                            {p.appearance}
                            {p.isDemo ? " · Sample" : ""}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            {c.links && (
              <div className="mt-8 flex flex-wrap gap-3">
                {c.links.map((l) => (
                  <ButtonLink key={l.href} href={l.href} variant={dark ? "outline-light" : "outline"}>
                    {l.label}
                  </ButtonLink>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
