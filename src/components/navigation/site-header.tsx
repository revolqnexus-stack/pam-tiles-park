"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { ArrowUpRight, ChevronDown, Heart, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { useEnquiry } from "@/components/enquiry/enquiry-provider";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { EASE } from "@/components/ui/reveal";
import { useWishlist } from "@/components/wishlist/wishlist-store";
import { business } from "@/data/business";
import { Wordmark } from "./wordmark";

/** Full list, used by the mobile menu. */
export const primaryNav = [
  { href: "/collections", label: "Collections" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/about", label: "About" },
  { href: "/showroom", label: "Visit Showroom" },
];

export const toolsNav = [
  { href: "/my-space", label: "My Space visualiser", note: "Try a surface on a photo of your room" },
  { href: "/tile-calculator", label: "Tile calculator", note: "Estimate how many tiles you need" },
  { href: "/wishlist", label: "Saved surfaces", note: "Your shortlist, ready to send" },
];

/** Shop by category row under the main bar, shown on every page */
export const categoryNav = [
  { href: "/collections", label: "All tiles" },
  { href: "/collections?surface=floor", label: "Floor tiles" },
  { href: "/collections?surface=wall", label: "Wall tiles" },
  { href: "/collections?space=bathrooms", label: "Bathroom" },
  { href: "/collections?space=kitchens", label: "Kitchen" },
  { href: "/collections?space=outdoor", label: "Outdoor & parking" },
  { href: "/collections?category=marble-look", label: "Marble look" },
  { href: "/collections?category=wood-look", label: "Wood look" },
  { href: "/collections?category=stone-look", label: "Stone look" },
  { href: "/collections?category=large-format", label: "Large format" },
  { href: "/sanitaryware", label: "Sanitaryware", accent: true },
];

/** Routes that open with a full bleed dark photograph under the header */
const TRANSPARENT_ROUTES = new Set(["/"]);

/** Past this point the header tucks away while scrolling down. */
const HIDE_AFTER = 480;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const { count } = useWishlist();
  const { openEnquiry } = useEnquiry();
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const toolsRef = useRef<HTMLLIElement>(null);
  const toolsId = useId();

  useMotionValueEvent(scrollY, "change", (y) => {
    setScrolled(y > 48);
    const prev = scrollY.getPrevious() ?? 0;
    // Small movements are ignored so the header does not flicker
    if (Math.abs(y - prev) < 6) return;
    setTucked(y > HIDE_AFTER && y > prev);
  });

  // Close menus after navigating
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setToolsOpen(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    if (!toolsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setToolsOpen(false);
      toolsRef.current?.querySelector("button")?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!toolsRef.current?.contains(e.target as Node)) setToolsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [toolsOpen]);

  const transparent = TRANSPARENT_ROUTES.has(pathname) && !scrolled && !menuOpen;
  const hidden = tucked && !menuOpen && !toolsOpen;
  const toolsActive = toolsNav.some((t) => isActive(pathname, t.href));

  return (
    <>
      <header
        // Keyboard users always get the header back when they tab into it
        onFocusCapture={() => setTucked(false)}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,color,transform] duration-500 ease-soft ${
          transparent
            ? "border-transparent bg-transparent text-chalk"
            : "border-line/70 bg-ivory/70 text-graphite backdrop-blur-xl backdrop-saturate-150"
        } ${hidden ? "-translate-y-full" : "translate-y-0"}`}
      >
        <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between gap-6 px-6 md:h-20 lg:px-12">
          <Link
            href="/"
            className="shrink-0 py-2 transition-opacity duration-300 ease-soft hover:opacity-75"
            aria-label={`${business.name}, home`}
          >
            <Wordmark muted={transparent ? "text-chalk/75" : "text-ink-soft"} />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className={`flex items-center gap-1 rounded-full p-1.5 transition-colors duration-500 ease-soft ${transparent ? "glass-dark" : "glass"}`}>
              {primaryNav.slice(0, 2).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="glass-pill title-4 inline-flex px-4 py-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}

              <li ref={toolsRef} className="relative">
                <button
                  type="button"
                  aria-expanded={toolsOpen}
                  aria-controls={toolsId}
                  onClick={() => setToolsOpen((o) => !o)}
                  data-active={toolsActive || undefined}
                  className="glass-pill title-4 inline-flex items-center gap-1 px-4 py-2"
                >
                  Tools
                  <ChevronDown
                    aria-hidden
                    className={`size-3.5 transition-transform duration-500 ease-soft ${toolsOpen ? "rotate-180" : ""}`}
                    strokeWidth={1.5}
                  />
                </button>
                <AnimatePresence>
                  {toolsOpen && (
                    <motion.div
                      id={toolsId}
                      initial={{ opacity: 0, y: reduce ? 0 : -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="glass absolute top-full left-1/2 mt-5 w-80 -translate-x-1/2 overflow-hidden rounded-2xl text-graphite"
                    >
                      <ul className="flex flex-col p-2">
                        {toolsNav.map((t, i) => (
                          <li key={t.href}>
                            <Link
                              href={t.href}
                              aria-current={isActive(pathname, t.href) ? "page" : undefined}
                              className="group/t grid grid-cols-[1.75rem_1fr_auto] items-baseline gap-2 rounded-lg px-3 py-3 transition-colors duration-300 ease-soft hover:bg-chalk/80 aria-[current=page]:bg-chalk/80"
                            >
                              <span className="caption-4 text-ink-soft tabular-nums">0{i + 1}</span>
                              <span>
                                <span className="title-4 block group-hover/t:text-olive">{t.label}</span>
                                <span className="caption-5 mt-0.5 block text-ink-soft">{t.note}</span>
                              </span>
                              <span aria-hidden className="transition-transform duration-500 ease-soft group-hover/t:translate-x-1">
                                →
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>

              <li>
                <Link href="/about" aria-current={isActive(pathname, "/about") ? "page" : undefined} className="glass-pill title-4 inline-flex px-4 py-2">
                  About
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/wishlist"
              className="relative grid size-11 place-items-center transition-opacity duration-300 ease-soft hover:opacity-70"
              aria-label={count ? `Saved surfaces, ${count} saved` : "Saved surfaces"}
              aria-current={pathname === "/wishlist" ? "page" : undefined}
            >
              <Heart aria-hidden className="size-5" strokeWidth={1.5} fill={count ? "currentColor" : "none"} />
              {count > 0 && (
                <span className="absolute top-1.5 right-1 grid min-w-4 place-items-center bg-olive px-1 caption-3 text-chalk">
                  {count}
                </span>
              )}
            </Link>
            <Link
              href="/showroom"
              aria-current={isActive(pathname, "/showroom") ? "page" : undefined}
              // Over the homepage hero, the hero's own actions lead. This one
              // fades in once the visitor scrolls past, so the two never compete.
              tabIndex={transparent ? -1 : undefined}
              aria-hidden={transparent || undefined}
              className={`hidden min-h-11 items-center gap-2 rounded-full border border-graphite bg-graphite px-5 button-sm uppercase tracking-[0.14em] text-chalk transition-[opacity,background-color,border-color] duration-300 ease-soft hover:border-olive hover:bg-olive active:scale-[0.98] md:inline-flex ${
                transparent ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
            >
              Visit Showroom
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="relative grid size-11 place-items-center lg:hidden"
            >
              <span
                aria-hidden
                className={`absolute h-px w-6 bg-current transition-transform duration-500 ease-soft ${menuOpen ? "rotate-45" : "-translate-y-1"}`}
              />
              {/* Shorter lower line, squared up as it turns into a cross */}
              <span
                aria-hidden
                className={`absolute h-px w-6 origin-center bg-current transition-transform duration-500 ease-soft ${
                  menuOpen ? "-rotate-45" : "translate-x-1 translate-y-1 scale-x-[0.66]"
                }`}
              />
            </button>
          </div>
        </div>
        <Suspense fallback={<CategoryRow pathname={pathname} transparent={transparent} query="" />}>
          <CategoryRowWithQuery pathname={pathname} transparent={transparent} />
        </Suspense>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-x-0 top-[6.75rem] bottom-0 z-50 overflow-y-auto bg-ivory/90 backdrop-blur-2xl backdrop-saturate-150 md:top-[7.75rem] lg:hidden"
          >
            <nav aria-label="Mobile" className="flex min-h-full flex-col justify-between gap-12 px-6 pt-6 pb-8">
              <div>
                <ul className="flex flex-col border-t border-line">
                  {primaryNav.map((item, i) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: EASE, delay: Math.min(i * 0.06, 0.4) }}
                      className="border-b border-line"
                    >
                      <Link
                        href={item.href}
                        aria-current={isActive(pathname, item.href) ? "page" : undefined}
                        className="group/m grid grid-cols-[2rem_1fr_auto] items-baseline py-4 text-graphite aria-[current=page]:text-olive"
                      >
                        <span className="caption-4 text-ink-soft tabular-nums">0{i + 1}</span>
                        <span className="font-serif text-4xl leading-10">{item.label}</span>
                        <span aria-hidden className="text-ink-soft transition-transform duration-500 ease-soft group-hover/m:translate-x-1">
                          →
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>

                <motion.div
                  initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE, delay: 0.26 }}
                  className="mt-10"
                >
                  <p className="eyebrow text-ink-soft">Tools</p>
                  <ul className="mt-3 flex flex-col">
                    {toolsNav.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={isActive(pathname, item.href) ? "page" : undefined}
                          className="flex min-h-11 flex-col justify-center py-1 text-graphite aria-[current=page]:text-olive"
                        >
                          <span className="title-3">{item.label}</span>
                          <span className="caption-5 text-ink-soft">{item.note}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>

              {/* Reach the showroom without leaving the menu */}
              <motion.div
                initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.34 }}
              >
                <p className="caption-4 uppercase tracking-[0.2em] text-ink-soft">
                  {business.address.line1} · {business.address.city}
                </p>
                <div className="glass mt-4 grid grid-cols-3 overflow-hidden rounded-2xl">
                  <a
                    href={`tel:${business.phone.tel}`}
                    className="flex min-h-16 flex-col items-center justify-center gap-1.5 text-graphite transition-colors duration-300 ease-soft active:bg-chalk"
                  >
                    <Phone aria-hidden className="size-4" strokeWidth={1.5} />
                    <span className="caption-3 uppercase tracking-[0.14em]">Call</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      openEnquiry();
                    }}
                    className="flex min-h-16 flex-col items-center justify-center gap-1.5 border-x border-stone/70 text-graphite transition-colors duration-300 ease-soft active:bg-chalk"
                  >
                    <WhatsAppIcon className="size-4" />
                    <span className="caption-3 uppercase tracking-[0.14em]">WhatsApp</span>
                  </button>
                  <a
                    href={business.location.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-16 flex-col items-center justify-center gap-1.5 text-graphite transition-colors duration-300 ease-soft active:bg-chalk"
                  >
                    <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />
                    <span className="caption-3 uppercase tracking-[0.14em]">Directions</span>
                  </a>
                </div>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function CategoryRowWithQuery(props: { pathname: string; transparent: boolean }) {
  const params = useSearchParams();
  return <CategoryRow {...props} query={params.toString()} />;
}

/**
 * Thin, scrollable row of shortcuts into the catalogue, typeset like the
 * Revolq labels (Space Grotesk caps). The current filter is underlined.
 */
function CategoryRow({ pathname, transparent, query }: { pathname: string; transparent: boolean; query: string }) {
  const here = query ? `${pathname}?${query}` : pathname;
  return (
    <nav
      aria-label="Shop by category"
      className={`border-t transition-colors duration-500 ease-soft ${transparent ? "border-chalk/15" : "border-line/70"}`}
    >
      <ul className="mx-auto flex h-11 max-w-[90rem] items-center gap-1 overflow-x-auto px-3 scrollbar-none lg:justify-center lg:px-12">
        {categoryNav.map((c) => {
          const active = c.href === "/sanitaryware" ? isActive(pathname, c.href) : here === c.href;
          return (
            <li key={c.href} className="shrink-0">
              <Link
                href={c.href}
                aria-current={active ? "page" : undefined}
                className={`group/c relative inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 caption-3 uppercase tracking-[0.14em] whitespace-nowrap transition-colors duration-300 ease-soft ${
                  transparent ? "text-chalk/75 hover:text-chalk aria-[current=page]:text-chalk" : "text-ink-soft hover:text-graphite aria-[current=page]:text-graphite"
                }`}
              >
                {c.accent && <span aria-hidden className="size-1.5 rounded-full bg-bronze" />}
                {c.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-3 bottom-1 h-px origin-left scale-x-0 transition-transform duration-500 ease-soft group-hover/c:scale-x-100 group-aria-[current=page]/c:scale-x-100 ${
                    transparent ? "bg-chalk" : "bg-graphite"
                  }`}
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
