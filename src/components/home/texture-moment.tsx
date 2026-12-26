"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";

/**
 * A full bleed pause between the catalogue grids: one slab up close, drifting
 * slowly across the frame as the page scrolls, and a single line of type.
 */
export function TextureMoment() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <section
      ref={ref}
      aria-label="Calacatta Oro up close"
      className="relative isolate flex min-h-[36rem] items-end overflow-hidden bg-stone md:min-h-[44rem]"
    >
      <motion.div style={reduce ? undefined : { x, y }} className="absolute -inset-[8%] -z-10">
        <Photo name="texCalacatta" alt="" sizes="120vw" />
      </motion.div>
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-6 px-6 py-12 md:flex-row md:items-end md:justify-between md:py-16 lg:px-12">
        <Reveal as="div">
          <p className="heading-1 max-w-3xl text-balance text-graphite lg:text-7xl">
            Up close, the <em>vein</em> is the whole story.
          </p>
        </Reveal>
        <Link
          href="/collections/calacatta-oro"
          data-cursor="View"
          className="glass shrink-0 self-start rounded-full px-4 py-2 caption-4 uppercase tracking-[0.14em] text-graphite transition-transform duration-300 ease-soft hover:-translate-y-0.5 active:scale-[0.98] md:self-auto"
        >
          Calacatta Oro · Marble look
        </Link>
      </div>
    </section>
  );
}
