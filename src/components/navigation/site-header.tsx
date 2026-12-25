"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Heart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { business } from "@/data/business";
import { EASE } from "@/components/ui/reveal";
import { useWishlist } from "@/components/wishlist/wishlist-store";
import { Wordmark } from "./wordmark";

export const primaryNav = [
  { href: "/collections", label: "Collections" },
  { href: "/inspiration", label: "Inspiration" },
  { href: "/about", label: "About" },
  { href: "/showroom", label: "Visit Showroom" },
];

const toolsNav = [
  { href: "/my-space", label: "My Space visualiser" },
  { href: "/tile-calculator", label: "Tile calculator" },
  { href: "/wishlist", label: "Saved surfaces" },
];

/** Routes that open with a full bleed dark photograph under the header */
const TRANSPARENT_ROUTES = new Set(["/"]);

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useWishlist();

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 48));

  // Close the menu after navigating
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const transparent = TRANSPARENT_ROUTES.has(pathname) && !scrolled && !menuOpen;
  const tone = transparent ? "text-chalk" : "text-graphite";

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-500 ease-soft ${
        transparent ? "border-b border-transparent bg-transparent" : "border-b border-line bg-ivory/95 backdrop-blur-md"
      } ${tone}`}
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
          <ul className="flex items-center gap-8">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className="link-line title-4 py-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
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
            href="/collections"
            // Over the homepage hero, the hero's own buttons lead. This one
            // fades in once the visitor scrolls past, so the two never compete.
            tabIndex={transparent ? -1 : undefined}
            aria-hidden={transparent || undefined}
            className={`hidden min-h-11 items-center border border-graphite bg-graphite px-6 button-sm uppercase tracking-[0.14em] text-chalk transition-[opacity,background-color,border-color] duration-300 ease-soft hover:border-olive hover:bg-olive md:inline-flex ${
              transparent ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            Explore Collections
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
            <span
              aria-hidden
              className={`absolute h-px w-6 bg-current transition-transform duration-500 ease-soft ${menuOpen ? "-rotate-45" : "translate-y-1"}`}
            />
          </button>
        </div>
      </div>
    </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto bg-ivory/[0.98] backdrop-blur-xl md:top-20 lg:hidden"
          >
            <nav aria-label="Mobile" className="flex min-h-full flex-col justify-between px-6 pt-8 pb-12">
              <ul className="flex flex-col">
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
                      className="flex items-baseline justify-between py-4 font-serif text-4xl leading-10 font-light text-graphite aria-[current=page]:text-olive"
                    >
                      {item.label}
                      <span className="caption-4 text-ink-soft">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: reduce ? 0 : 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
                className="mt-12"
              >
                <p className="eyebrow text-ink-soft">Tools</p>
                <ul className="mt-4 flex flex-col gap-1">
                  {toolsNav.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive(pathname, item.href) ? "page" : undefined}
                        className="flex min-h-11 items-center title-3 text-graphite aria-[current=page]:text-olive"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/collections"
                  className="mt-8 flex min-h-12 items-center justify-center bg-graphite px-6 button-sm uppercase tracking-[0.14em] text-chalk"
                >
                  Explore Collections
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
