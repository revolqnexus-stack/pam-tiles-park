"use client";

import { MapPin } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { business } from "@/data/business";
import fixtureData from "@/data/planner-fixtures.json";
import { FloorLayers, FloorSwitcher, useFloorSwitcher } from "./floor-switcher";
import { TileIntro } from "./tile-intro";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { EASE } from "@/components/ui/reveal";

const SLIDES = [
  { id: "floors", label: "Surfaces" },
  { id: "sanitaryware", label: "Sanitaryware" },
  { id: "planner", label: "Bathroom planner" },
] as const;

const INTERVAL = 8000;

/** Three Jaquar cut outs for the sanitaryware banner: WC, basin, mixer */
const showcase = [fixtureData.wc[0], fixtureData.basin[1], fixtureData.mixer[0]];

/**
 * Homepage hero: three banners, crossfaded with opacity only. The first is
 * the floor switcher room; the others promote sanitaryware and the bathroom
 * planner. Autoplay pauses on hover, on focus, once the visitor uses the
 * floor switcher, and never runs under reduced motion.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, reduce ? 1.04 : 1.12]);

  const floors = useFloorSwitcher();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [stopped, setStopped] = useState(false);

  // Using the floor switcher means the visitor is busy with slide one
  if (floors.changed && !stopped) setStopped(true);

  const go = useCallback((i: number) => setSlide((i + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (reduce || paused || stopped) return;
    const t = window.setTimeout(() => go(slide + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [slide, paused, stopped, reduce, go]);

  // Swipe between banners on touch screens
  const touch = useRef<number | null>(null);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 32 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, transition: { duration: 0.3, ease: EASE } },
    transition: { duration: 1, ease: EASE, delay },
  });

  const running = !reduce && !paused && !stopped;

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-labelledby="hero-title"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) {
          setStopped(true);
          go(slide + (dx < 0 ? 1 : -1));
        }
      }}
      className="on-dark relative isolate flex h-[100svh] min-h-[46rem] items-end overflow-hidden bg-graphite text-chalk"
    >
      <motion.div className="absolute inset-0 -z-10" style={{ y, scale }}>
        <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, ease: EASE }}>
          <div className={`absolute inset-0 transition-opacity duration-1000 ease-soft ${slide === 0 ? "opacity-100" : "opacity-0"}`}>
            <Photo name="heroLiving" priority sizes="100vw" className="object-[30%_center]" />
            <FloorLayers state={floors} />
          </div>
          <div aria-hidden={slide !== 1} className={`absolute inset-0 transition-opacity duration-1000 ease-soft ${slide === 1 ? "opacity-100" : "opacity-0"}`}>
            <Photo name="bathVanity" sizes="100vw" className="object-[60%_center]" />
          </div>
          <div aria-hidden={slide !== 2} className={`absolute inset-0 transition-opacity duration-1000 ease-soft ${slide === 2 ? "opacity-100" : "opacity-0"}`}>
            <Photo name="bathMarble" sizes="100vw" className="object-center" />
          </div>
        </motion.div>
      </motion.div>
      {/* Flat overlay for legibility; no gradient */}
      <div aria-hidden className={`absolute inset-0 -z-10 transition-colors duration-1000 ease-soft ${slide === 0 ? "bg-graphite/45" : "bg-graphite/60"}`} />
      <TileIntro />

      <div className="mx-auto w-full max-w-[90rem] px-6 pb-28 lg:px-12">
        <AnimatePresence mode="wait" initial={false}>
          {slide === 0 && (
            <motion.div key="floors" className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12" exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
              <div className="lg:col-span-8">
                <motion.p {...rise(0.2)} className="eyebrow text-chalk/80">
                  Architectural surfaces · Proddatur
                </motion.p>
                <h1 id="hero-title" className="display-1 mt-4 md:mt-6 max-w-3xl">
                  <motion.span {...rise(0.35)} className="hero-text block pb-1">
                    Spaces deserve
                  </motion.span>
                  <motion.span {...rise(0.5)} className="hero-text block pb-2">
                    <em>beautiful foundations.</em>
                  </motion.span>
                </h1>
                <motion.p {...rise(0.7)} className="body-1 mt-6 md:mt-8 max-w-[680px] text-chalk/85">
                  Tiles, surfaces and complete Jaquar sanitaryware for the spaces you call home.
                </motion.p>
                <motion.div {...rise(0.85)} className="mt-8 flex flex-col items-start gap-6 md:mt-12 sm:flex-row sm:items-center sm:gap-8">
                  <ButtonLink
                    href="/collections"
                    variant="light"
                    className="w-full rounded-full sm:w-auto"
                    icon={<span aria-hidden className="transition-transform duration-500 ease-soft group-hover/btn:translate-x-1">→</span>}
                  >
                    Explore Collections
                  </ButtonLink>
                  <Link
                    href="/showroom"
                    className="glass-dark group/sr hidden min-h-11 sm:inline-flex items-center gap-3 rounded-full py-2 pr-6 pl-4 text-chalk transition-[color,transform] duration-300 ease-soft hover:text-stone active:scale-[0.98]"
                  >
                    <MapPin aria-hidden className="size-4 shrink-0 opacity-75" strokeWidth={1.5} />
                    <span className="flex flex-col gap-1">
                      <span className="button-sm uppercase tracking-[0.14em]">Visit the showroom</span>
                      <span className="caption-5 text-chalk/70">
                        {business.address.line1}, {business.address.city}
                      </span>
                    </span>
                  </Link>
                </motion.div>
              </div>
              <motion.div {...rise(1.1)} className="flex flex-col gap-6 lg:col-span-4 lg:items-end">
                <FloorSwitcher state={floors} />
                <p className="hidden caption-5 max-w-56 text-right text-chalk/60 lg:block">
                  Illustrative room. Floors are digital previews at each tile&apos;s listed size.
                </p>
              </motion.div>
            </motion.div>
          )}

          {slide === 1 && (
            <motion.div key="sanitaryware" className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12" exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
              <div className="lg:col-span-7">
                <motion.p {...rise(0.1)} className="eyebrow text-chalk/80">
                  Now in the showroom · Jaquar
                </motion.p>
                <motion.p {...rise(0.2)} className="display-1 mt-6 max-w-3xl">
                  <span className="hero-text block pb-1">The whole bathroom,</span>
                  <span className="hero-text block pb-2">
                    <em>under one roof.</em>
                  </span>
                </motion.p>
                <motion.p {...rise(0.35)} className="body-1 mt-8 max-w-[600px] text-chalk/85">
                  Basins, WCs, faucets, showers, enclosures, tubs and steam. Find the code, ask the price on WhatsApp.
                </motion.p>
                <motion.div {...rise(0.5)} className="mt-10 md:mt-12">
                  <ButtonLink
                    href="/sanitaryware"
                    variant="light"
                    className="w-full sm:w-auto"
                    icon={<span aria-hidden className="transition-transform duration-500 ease-soft group-hover/btn:translate-x-1">→</span>}
                  >
                    Browse sanitaryware
                  </ButtonLink>
                </motion.div>
              </div>
              <motion.ul {...rise(0.6)} aria-label="From the Jaquar range" className="glass-dark hidden grid-cols-3 gap-2 rounded-3xl p-3 sm:grid lg:col-span-5 lg:ml-auto lg:w-full lg:max-w-md">
                {showcase.map((f) => (
                  <li key={f.id} className="relative aspect-square overflow-hidden rounded-2xl bg-chalk/90 p-3">
                    <Image src={f.src} alt="" width={f.w} height={f.h} sizes="160px" className="size-full object-contain" />
                  </li>
                ))}
              </motion.ul>
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div key="planner" className="grid gap-10 lg:grid-cols-12 lg:items-end" exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
              <div className="lg:col-span-8">
                <motion.p {...rise(0.1)} className="eyebrow text-chalk/80">
                  Free bathroom planner
                </motion.p>
                <motion.p {...rise(0.2)} className="display-1 mt-6 max-w-3xl">
                  <span className="hero-text block pb-1">Floor, walls, fittings.</span>
                  <span className="hero-text block pb-2">
                    <em>Planned in a minute.</em>
                  </span>
                </motion.p>
                <motion.p {...rise(0.35)} className="body-1 mt-8 max-w-[600px] text-chalk/85">
                  Lay real sized tiles on the floor and walls, add a Jaquar WC and basin, and get the tile count for your room.
                </motion.p>
                <motion.div {...rise(0.5)} className="mt-10 md:mt-12">
                  <ButtonLink
                    href="/my-space#bathroom"
                    variant="light"
                    className="w-full sm:w-auto"
                    icon={<span aria-hidden className="transition-transform duration-500 ease-soft group-hover/btn:translate-x-1">→</span>}
                  >
                    Plan my bathroom
                  </ButtonLink>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Banner controls: numbered, with a progress line on the current one */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        {/* Mobile: keep clear of the floating Enquire button */}
        <div className="mx-auto flex max-w-[90rem] items-center gap-2 pr-48 pb-6 pl-6 sm:px-6 lg:px-12">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setStopped(true);
                go(i);
              }}
              aria-label={`Show banner ${i + 1}: ${s.label}`}
              aria-current={slide === i ? "true" : undefined}
              className="group/dot flex min-h-11 flex-1 flex-col justify-center gap-2 text-left sm:max-w-40"
            >
              <span className={`caption-4 uppercase tracking-[0.14em] transition-colors duration-300 ease-soft ${slide === i ? "text-chalk" : "text-chalk/55 group-hover/dot:text-chalk/85"}`}>
                <span className="tabular-nums">0{i + 1}</span>
                <span className="ml-2 hidden sm:inline">{s.label}</span>
              </span>
              <span className="relative block h-px w-full overflow-hidden bg-chalk/25">
                <span
                  key={`${slide}-${running}`}
                  className={`absolute inset-0 origin-left bg-chalk ${slide === i ? (running ? "hero-progress" : "") : "scale-x-0"} ${slide === i && !running ? "scale-x-100" : ""}`}
                  style={slide === i && running ? { animationDuration: `${INTERVAL}ms` } : undefined}
                />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
