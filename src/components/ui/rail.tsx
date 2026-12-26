"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Children, useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Reveal } from "./reveal";

type Props = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  viewAll?: { href: string; label?: string };
  /** Accessible name for the row, e.g. "Categories" */
  label: string;
  /** Width of each slide at each breakpoint, as Tailwind basis classes */
  slideClass: string;
  tone?: "light" | "dark";
  className?: string;
  children: ReactNode;
};

/**
 * A titled, swipeable row of cards: arrows and "View all" on the right of the
 * header, page pills underneath. Arrows and pills hide when everything fits.
 */
export function Rail({ id, eyebrow, title, intro, viewAll, label, slideClass, tone = "light", className = "", children }: Props) {
  const [ref, embla] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", slidesToScroll: "auto", duration: 28 });
  const [snaps, setSnaps] = useState<number[]>([]);
  const fill = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState({ prev: false, next: false });

  useEffect(() => {
    if (!embla) return;
    const sync = () => {
      setSnaps(embla.scrollSnapList());
      setEdge({ prev: embla.canScrollPrev(), next: embla.canScrollNext() });
    };
    // The bar fills with the scroll itself, written straight to the style
    // so dragging never re-renders the row
    const progress = () => {
      const el = fill.current;
      if (!el) return;
      const view = Math.min(1, embla.rootNode().clientWidth / Math.max(1, embla.containerNode().scrollWidth));
      const p = Math.max(0, Math.min(1, embla.scrollProgress()));
      el.style.transform = `scaleX(${view + (1 - view) * p})`;
    };
    sync();
    progress();
    embla.on("select", sync).on("reInit", sync).on("scroll", progress).on("reInit", progress).on("slidesInView", progress);
    return () => {
      embla.off("select", sync).off("reInit", sync).off("scroll", progress).off("reInit", progress).off("slidesInView", progress);
    };
  }, [embla]);

  const prev = useCallback(() => embla?.scrollPrev(), [embla]);
  const next = useCallback(() => embla?.scrollNext(), [embla]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") prev();
    if (e.key === "ArrowRight") next();
  };

  const dark = tone === "dark";
  const scrolls = snaps.length > 1;
  const arrow = `grid size-11 place-items-center rounded-full transition-[background-color,color,opacity,transform] duration-300 ease-soft active:scale-95 disabled:pointer-events-none disabled:opacity-35 ${
    dark ? "glass-dark text-chalk hover:bg-chalk hover:text-graphite" : "glass text-graphite hover:bg-graphite hover:text-chalk"
  }`;

  return (
    <section aria-labelledby={id} className={`${dark ? "bg-graphite text-chalk" : "text-graphite"} ${className}`}>
      <div className="mx-auto max-w-[90rem] px-6 py-16 md:py-20 lg:px-12">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className={`eyebrow section-no ${dark ? "text-bronze" : "text-olive"}`}>{eyebrow}</p>
            <h2 id={id} className="heading-3 mt-3">
              {title}
            </h2>
            {intro && <p className={`body-6 mt-3 max-w-xl ${dark ? "text-chalk/70" : "text-ink-soft"}`}>{intro}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {scrolls && (
              <div className="hidden items-center gap-2 md:flex">
                <button type="button" onClick={prev} disabled={!edge.prev} aria-label={`Previous ${label.toLowerCase()}`} aria-controls={`${id}-row`} className={arrow}>
                  <ChevronLeft aria-hidden className="size-4" strokeWidth={1.5} />
                </button>
                <button type="button" onClick={next} disabled={!edge.next} aria-label={`More ${label.toLowerCase()}`} aria-controls={`${id}-row`} className={arrow}>
                  <ChevronRight aria-hidden className="size-4" strokeWidth={1.5} />
                </button>
              </div>
            )}
            {viewAll && (
              <Link
                href={viewAll.href}
                className={`group inline-flex min-h-11 items-center gap-2 button-sm uppercase tracking-[0.14em] transition-colors duration-300 ease-soft ${
                  dark ? "text-chalk hover:text-bronze" : "text-graphite hover:text-olive"
                }`}
              >
                <span className="link-line group-hover:after:origin-left group-hover:after:scale-x-100">{viewAll.label ?? "View all"}</span>
                <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
                  →
                </span>
              </Link>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-10 md:mt-12">
          <div
            ref={ref}
            id={`${id}-row`}
            role="region"
            aria-roledescription="carousel"
            aria-label={label}
            tabIndex={0}
            onKeyDown={onKey}
            className="-mx-6 overflow-hidden px-6 focus-visible:outline-offset-4 lg:mx-0 lg:px-0"
          >
            <ul className="-ml-4 flex touch-pan-y md:-ml-6">
              {Children.toArray(children).map((child, i) => (
                <li key={i} data-cursor="View" className={`min-w-0 shrink-0 grow-0 pl-4 md:pl-6 ${slideClass}`}>
                  {child}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <div aria-hidden className={`mx-auto mt-8 h-0.5 w-40 overflow-hidden rounded-full md:w-56 ${scrolls ? "" : "invisible"} ${dark ? "bg-chalk/15" : "bg-stone"}`}>
          <span ref={fill} style={{ transform: "scaleX(0)" }} className="block h-full w-full origin-left rounded-full bg-bronze transition-transform duration-200 ease-soft" />
        </div>
      </div>
    </section>
  );
}
