import { cacheLife } from "next/cache";
import Link from "next/link";
import { Wordmark } from "@/components/navigation/wordmark";
import { business } from "@/data/business";
import { collections } from "@/data/categories";
import { quickWhatsappUrl } from "@/lib/whatsapp";

const explore = [
  { href: "/collections", label: "Collections" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/about", label: "About the studio" },
  { href: "/showroom", label: "Visit the showroom" },
  { href: "/my-space", label: "My Space visualiser" },
  { href: "/tile-calculator", label: "Tile calculator" },
  { href: "/wishlist", label: "Saved surfaces" },
];

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const year = await currentYear();
  return (
    <footer className="on-dark bg-graphite text-chalk">
      <div className="mx-auto max-w-[90rem] px-6 pt-24 pb-12 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Wordmark muted="text-chalk/60" />
            <p className="caption-4 mt-4 uppercase tracking-[0.2em] text-chalk/60">
              {business.address.line1} · {business.address.city}
            </p>
            <p className="heading-3 mt-8 max-w-sm text-chalk">{business.tagline}</p>
            <p className="body-6 mt-6 max-w-sm text-chalk/70">{business.statement}</p>
          </div>

          <nav aria-label="Footer" className="grid gap-12 sm:grid-cols-3 lg:col-span-8">
            <div>
              <p className="eyebrow text-chalk/50">Explore</p>
              <ul className="mt-6 flex flex-col gap-3">
                {explore.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-line body-6 text-chalk/85 hover:text-chalk">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow text-chalk/50">Surfaces</p>
              <ul className="mt-6 flex flex-col gap-3">
                {collections.map((c) => (
                  <li key={c.id}>
                    <Link href={`/collections?category=${c.id}`} className="link-line body-6 text-chalk/85 hover:text-chalk">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow text-chalk/50">Visit</p>
              <address className="mt-6 flex flex-col gap-3 not-italic body-6 text-chalk/85">
                <span>
                  {business.address.line1}
                  <br />
                  {business.address.city}, {business.address.state}
                </span>
                <a href={`tel:${business.phone.tel}`} className="link-line w-fit hover:text-chalk">
                  {business.phone.display}
                </a>
                <a href={business.location.directionsUrl} target="_blank" rel="noopener noreferrer" className="link-line w-fit hover:text-chalk">
                  Get directions
                </a>
                <a href={quickWhatsappUrl()} target="_blank" rel="noopener noreferrer" className="link-line w-fit hover:text-chalk">
                  WhatsApp us
                </a>
                {business.social.instagram && (
                  <a href={business.social.instagram} target="_blank" rel="noopener noreferrer" className="link-line w-fit hover:text-chalk">
                    Instagram
                  </a>
                )}
              </address>
            </div>
          </nav>
        </div>

        <div className="mt-24 flex flex-col gap-6 border-t border-chalk/15 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="caption-5 text-chalk/60">
            © {year} {business.name}. Photography is illustrative and sourced from Unsplash.
          </p>
          <ul className="flex flex-wrap gap-6 caption-5 text-chalk/60">
            <li>
              <Link href="/privacy" className="link-line hover:text-chalk">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="link-line hover:text-chalk">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/admin" className="link-line hover:text-chalk">
                Staff
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
