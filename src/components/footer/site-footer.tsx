import { ArrowUp, ArrowUpRight } from "lucide-react";
import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { branchPlaces, business, visibleBranches } from "@/data/business";
import { collections } from "@/data/categories";
import { quickWhatsappUrl } from "@/lib/whatsapp";
import { SectionSeam } from "@/components/ui/section-seam";
import { Aurora } from "./aurora";
import { FooterCta } from "./footer-cta";
import { MadeByRevolq } from "./made-by-revolq";

const explore = [
  { href: "/collections", label: "Collections" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/kerala", label: "Kerala Homes" },
  { href: "/about", label: "About PAM" },
  { href: "/showroom", label: "Visit the showroom" },
  { href: "/my-space", label: "My Space" },
  { href: "/tile-calculator", label: "Tile calculator" },
  { href: "/wishlist", label: "Saved surfaces" },
];

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const head = "eyebrow text-chalk/50";
const link =
  "link-line text-chalk/80 transition-colors duration-300 ease-soft hover:text-chalk";

/**
 * Footer, set like the back pages of a catalogue: a closing invitation to
 * visit, an index, the showroom's particulars, then the name set large.
 */
export async function SiteFooter() {
  const year = await currentYear();
  const { address } = business;

  return (
    <footer className="on-dark relative isolate overflow-hidden bg-graphite text-chalk">
      <SectionSeam tone="dark" />
      {/* Aurora in the palette, kept low so text contrast holds */}
      <Aurora className="absolute inset-0 -z-10 opacity-45" />

      <Suspense fallback={null}>
        <FooterCta />
      </Suspense>

      <div className="mx-auto max-w-[90rem] px-6 lg:px-12">
        <div className="grid gap-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="heading-3 max-w-sm text-chalk">{business.tagline}</p>
            <p className="body-6 mt-4 max-w-sm text-chalk/70">
              {business.statement}
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid gap-12 sm:grid-cols-2 md:grid-cols-3 lg:col-span-8"
          >
            <section aria-labelledby="footer-explore">
              <h2 id="footer-explore" className={head}>
                Explore
              </h2>
              <ol className="mt-5 flex flex-col">
                {explore.map((l, i) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="group/f flex min-h-10 items-baseline gap-3 text-chalk/80 transition-colors duration-300 ease-soft hover:text-chalk"
                    >
                      <span className="caption-4 w-5 text-chalk/40 tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-serif text-xl leading-7 transition-transform duration-500 ease-soft group-hover/f:translate-x-1">
                        {l.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="footer-surfaces">
              <h2 id="footer-surfaces" className={head}>
                Surfaces
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {collections.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/collections?category=${c.id}`}
                      className={`body-6 ${link}`}
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="footer-visit"
              className="sm:col-span-2 md:col-span-1"
            >
              <h2 id="footer-visit" className={head}>
                Visit
              </h2>
              <address className="mt-5 not-italic">
                <span className="block font-serif text-xl leading-7 text-chalk">
                  {address.line1}, {address.city}
                </span>
                <span className="body-6 mt-1 block text-chalk/60">
                  {address.district}, {address.state} {address.postalCode}
                </span>
              </address>
              {visibleBranches.length > 1 && (
                <p className="body-6 mt-3 text-chalk/60">
                  Branches in {branchPlaces()}.{" "}
                  <Link href="/showroom#branches" className={link}>
                    All branches
                  </Link>
                </p>
              )}

              <dl className="mt-5 flex flex-col gap-1">
                {business.hours.schedule.map((h) => (
                  <div
                    key={h.days}
                    className="flex flex-wrap justify-between gap-x-4"
                  >
                    <dt className="body-6 text-chalk/60">{h.days}</dt>
                    <dd className="body-6 text-chalk/80 tabular-nums">
                      {h.open} to {h.close}
                    </dd>
                  </div>
                ))}
              </dl>
              {!business.hours.verified && (
                <p className="caption-5 mt-2 text-chalk/50">
                  Hours pending confirmation.
                </p>
              )}

              <ul className="mt-6 flex flex-col gap-3 body-6">
                <li>
                  <a
                    href={`tel:${business.phone.tel}`}
                    className={`tabular-nums ${link}`}
                  >
                    {business.phone.display}
                  </a>
                </li>
                {business.phoneAlt && (
                  <li>
                    <a
                      href={`tel:${business.phoneAlt.tel}`}
                      className={`tabular-nums ${link}`}
                    >
                      {business.phoneAlt.display}
                    </a>
                  </li>
                )}
                {business.landline && (
                  <li>
                    <a
                      href={`tel:${business.landline.tel}`}
                      className={`tabular-nums ${link}`}
                    >
                      {business.landline.display}{" "}
                      <span className="text-chalk/50">landline</span>
                    </a>
                  </li>
                )}
                {business.email && (
                  <li>
                    <a href={`mailto:${business.email}`} className={`break-all ${link}`}>
                      {business.email}
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href={quickWhatsappUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link}
                  >
                    WhatsApp us
                  </a>
                </li>
                <li>
                  <a
                    href={business.location.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/d inline-flex items-center gap-1 text-chalk transition-colors duration-300 ease-soft hover:text-stone"
                  >
                    <span className="link-line link-line-static">
                      Get directions
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 transition-transform duration-500 ease-soft group-hover/d:translate-x-0.5 group-hover/d:-translate-y-0.5"
                      strokeWidth={1.5}
                    />
                  </a>
                </li>
                {(
                  [
                    ["Instagram", business.social.instagram],
                    ["Facebook", business.social.facebook],
                    ["YouTube", business.social.youtube],
                  ] as const
                ).map(([label, href]) =>
                  href ? (
                    <li key={label}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={link}
                      >
                        {label}
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
            </section>
          </nav>
        </div>

        {/* The name, set large as the last word */}
        <div className="relative flex items-end justify-between gap-6 border-t border-chalk/15 py-10 md:py-12">
          {/* Oversized tonal mark, cropped by the footer edge, sitting behind the name */}
          <Image
            src="/logo/mark-mono-412.webp"
            alt=""
            aria-hidden
            width={412}
            height={412}
            sizes="(min-width: 1024px) 34rem, 18rem"
            className="pointer-events-none absolute -right-16 -bottom-40 -z-10 size-72 rotate-[8deg] opacity-[0.07] select-none sm:-bottom-48 sm:size-96 lg:-right-24 lg:-bottom-64 lg:size-[34rem]"
          />
          <Link
            href="/"
            className="group/w flex items-center gap-4 text-chalk sm:gap-6 lg:gap-8"
            aria-label={`${business.name}, home`}
          >
            <Image
              src="/logo/mark-256.png"
              alt=""
              width={256}
              height={256}
              sizes="(min-width: 1024px) 112px, 64px"
              className="size-12 shrink-0 self-start transition-transform duration-500 ease-soft group-hover/w:rotate-[8deg] sm:size-16 lg:mt-2 lg:size-28"
            />
            <span>
              <span className="block font-serif text-5xl leading-none tracking-[-0.03em] transition-colors duration-500 ease-soft group-hover/w:text-stone sm:text-7xl lg:text-9xl">
                PAM <em className="italic">Tiles Park</em>
              </span>
              <span className="mt-3 block font-mono caption-3 tracking-[0.34em] text-chalk/60 sm:mt-4">
                TILES · SANITARYWARE · {business.region.toUpperCase()}
              </span>
            </span>
          </Link>
          <a
            href="#main"
            aria-label="Back to top"
            className="glass-dark mb-1 hidden size-14 shrink-0 place-items-center rounded-full text-chalk transition-[border-color,transform] duration-500 ease-soft hover:-translate-y-1 hover:border-chalk md:grid"
          >
            <ArrowUp aria-hidden className="size-5" strokeWidth={1.5} />
          </a>
        </div>

        {/* Colophon. The space below keeps it clear of the floating enquiry button. */}
        <div className="flex flex-col gap-2 border-t border-chalk/15 pt-4 pb-24 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 caption-5 text-chalk/60">
            <span>
              © {year} {business.name}
            </span>
            <span>Photography is illustrative, from Unsplash and Wikimedia Commons.</span>
            <Link
              href="/credits"
              className="link-line inline-flex min-h-11 items-center hover:text-chalk"
            >
              Photo credits
            </Link>
            <Link
              href="/privacy"
              className="link-line inline-flex min-h-11 items-center hover:text-chalk"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="link-line inline-flex min-h-11 items-center hover:text-chalk"
            >
              Terms
            </Link>
            <Link
              href="/admin"
              className="link-line inline-flex min-h-11 items-center hover:text-chalk"
            >
              Staff
            </Link>
          </div>
          <MadeByRevolq />
        </div>
      </div>
    </footer>
  );
}
