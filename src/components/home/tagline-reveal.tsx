"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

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
 * Large type moment. Each word moves from a muted tone to full colour, in
 * reading order, as the section scrolls past the middle of the viewport.
 * Motion's scroll tracking is rAF throttled. Reduced motion shows full colour.
 */
export function TaglineReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });

  const words = LINES.flatMap((line, li) => line.split(" ").map((w, wi) => ({ w, li, key: `${li}-${wi}` })));
  const total = words.length;

  return (
    <section aria-label="Our belief" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <div ref={ref} className="mx-auto max-w-4xl">
          <p className="eyebrow text-olive">Our belief</p>
          <p className="heading-1 mt-8 text-graphite md:text-6xl lg:text-7xl">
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
      </div>
    </section>
  );
}
