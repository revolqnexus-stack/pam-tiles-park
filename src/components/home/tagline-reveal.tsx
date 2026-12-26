"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";

const LINES = ["Every space begins", "with a surface.", "Choose one you will", "love for years."];

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.28, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}
    </motion.span>
  );
}

/**
 * Large type moment with a payoff. Each word moves from a muted tone to full
 * colour as the section scrolls past the middle of the viewport, then a wide
 * photograph settles into place beneath it. Motion's scroll tracking is rAF
 * throttled. Reduced motion shows full colour and a still image.
 */
export function TaglineReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const { scrollYProgress: frameProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  const scale = useTransform(frameProgress, [0, 0.6], [1.14, 1]);

  const words = LINES.flatMap((line, li) => line.split(" ").map((w, wi) => ({ w, li, key: `${li}-${wi}` })));
  const total = words.length;

  return (
    <section aria-label="Our belief" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 pt-20 pb-16 md:pt-24 md:pb-20 lg:px-12">
        <div ref={ref} className="max-w-4xl">
          <p className="eyebrow section-no text-olive">Our belief</p>
          <p className="heading-1 mt-6 text-graphite md:text-6xl lg:text-7xl">
            {LINES.map((line, li) => (
              <span key={li} className="block">
                {words
                  .map((word, index) => ({ ...word, index }))
                  .filter((x) => x.li === li)
                  .map(({ w, key, index }, wi, arr) => (
                    <span key={key}>
                      {reduce ? (
                        <span>{w}</span>
                      ) : (
                        <Word progress={scrollYProgress} range={[index / total, Math.min(1, (index + 1.5) / total)]}>
                          {w}
                        </Word>
                      )}
                      {wi < arr.length - 1 ? " " : ""}
                    </span>
                  ))}
              </span>
            ))}
          </p>
        </div>

        <div ref={frame} className="relative mt-12 aspect-[4/5] overflow-hidden rounded-3xl bg-stone sm:aspect-[16/10] md:mt-16 lg:aspect-[21/9]">
          <motion.div style={reduce ? undefined : { scale }} className="absolute inset-0">
            <Photo name="livingGarden" sizes="(min-width: 1440px) 1344px, 100vw" className="object-[50%_55%]" />
          </motion.div>
        </div>

        <Reveal className="mt-8 grid gap-6 md:mt-10 md:grid-cols-12">
          <p className="caption-5 text-ink-soft md:col-span-4">Stone, timber and porcelain carried from the living room out to the deck.</p>
          <div className="md:col-span-6 md:col-start-7">
            <p className="body-3 text-pretty text-ink-soft">
              The floor and the walls set the mood of a home long after the paint has changed. We help you choose them slowly, see them in daylight and
              live with them happily.
            </p>
            <Link
              href="/collections"
              className="group mt-6 inline-flex min-h-11 items-center gap-2 button-sm uppercase tracking-[0.14em] text-graphite transition-colors duration-300 ease-soft hover:text-olive"
            >
              <span className="link-line group-hover:after:origin-left group-hover:after:scale-x-100">Browse the collections</span>
              <span aria-hidden className="transition-transform duration-500 ease-soft group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
