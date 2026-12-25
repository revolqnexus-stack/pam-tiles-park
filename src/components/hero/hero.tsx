"use client";

import { MapPin } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { business } from "@/data/business";
import { FloorLayers, FloorSwitcher, useFloorSwitcher } from "./floor-switcher";
import { TileIntro } from "./tile-intro";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { EASE } from "@/components/ui/reveal";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, reduce ? 1.04 : 1.12]);

  const floors = useFloorSwitcher();

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 32 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, ease: EASE, delay },
  });

  return (
    <section ref={ref} aria-labelledby="hero-title" className="on-dark relative isolate flex h-[100svh] min-h-[40rem] items-end overflow-hidden bg-graphite text-chalk">
      <motion.div className="absolute inset-0 -z-10" style={{ y, scale }}>
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
        >
          <Photo name="heroLiving" priority sizes="100vw" className="object-[30%_center]" />
          <FloorLayers state={floors} />
        </motion.div>
      </motion.div>
      {/* Flat overlay for legibility; no gradient */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-graphite/45" />
      <TileIntro />

      <div className="mx-auto w-full max-w-[90rem] px-6 pb-24 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <motion.p {...rise(0.2)} className="eyebrow text-chalk/80">
              Architectural surfaces · Proddatur
            </motion.p>
            <h1 id="hero-title" className="display-1 mt-6 max-w-3xl">
              <motion.span {...rise(0.35)} className="hero-text block pb-1">
                Spaces deserve
              </motion.span>
              <motion.span {...rise(0.5)} className="hero-text block pb-2">
                <em>beautiful foundations.</em>
              </motion.span>
            </h1>
            <motion.p {...rise(0.7)} className="body-1 mt-8 max-w-[680px] text-chalk/85">
              Discover thoughtfully curated tiles and surfaces for the spaces you call home.
            </motion.p>
            {/* One primary action. The showroom visit is a quieter, underlined
                link that also tells people where the studio is. */}
            <motion.div {...rise(0.85)} className="mt-10 flex flex-col items-start gap-6 md:mt-12 sm:flex-row sm:items-center sm:gap-8">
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
                className="glass-dark group/sr inline-flex min-h-11 items-center gap-3 rounded-full py-2 pr-6 pl-4 text-chalk transition-[color,transform] duration-300 ease-soft hover:text-stone active:scale-[0.98]"
              >
                <MapPin aria-hidden className="size-4 shrink-0 opacity-75" strokeWidth={1.5} />
                <span className="flex flex-col gap-1">
                  <span className="button-sm uppercase tracking-[0.14em]">
                    Visit the showroom
                  </span>
                  <span className="caption-5 text-chalk/70">
                    {business.address.line1}, {business.address.city}
                  </span>
                </span>
              </Link>
            </motion.div>
          </div>

          <motion.div {...rise(1.1)} className="flex flex-col gap-6 lg:col-span-4 lg:items-end">
            <FloorSwitcher state={floors} />
            <div className="hidden items-end justify-end gap-6 lg:flex">
              <p className="caption-5 max-w-56 text-right text-chalk/60">
                Illustrative room. Floors are digital previews at each tile&apos;s listed size.
              </p>
              <a href="#studio" className="group flex flex-col items-center gap-4" aria-label="Scroll to the studio introduction">
                <span className="caption-4 uppercase tracking-[0.2em] text-chalk/70 [writing-mode:vertical-rl]">Scroll</span>
                <span className="relative block h-16 w-px overflow-hidden bg-chalk/25">
                  <span className="absolute inset-0 animate-scroll-cue bg-chalk" />
                </span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
