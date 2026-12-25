"use client";

import { useReducedMotion } from "motion/react";
import { useId } from "react";

const TONES = {
  /** Between ivory and chalk sections: a white highlight over a stone shadow */
  light: { line: "text-stone", stops: [["#ffffff", 0.8], ["#d6d0c5", 0.55], ["#a69b8d", 0.18]] },
  /** Into or out of graphite: a faint chalk sheen */
  dark: { line: "text-graphite", stops: [["#faf9f6", 0.16], ["#a38b68", 0.14], ["#252522", 0.3]] },
} as const;

/**
 * Frosted band where two sections meet, after the liquid boundary on the
 * Revolq site. An SVG turbulence filter makes the edge waver slowly.
 * Decorative only; the motion stops under prefers-reduced-motion.
 */
export function SectionSeam({ tone = "light" }: { tone?: keyof typeof TONES }) {
  const reduce = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = TONES[tone];

  return (
    <div aria-hidden className={`seam ${t.line}`}>
      <svg viewBox="0 0 1200 48" preserveAspectRatio="none">
        <defs>
          <filter id={`f${id}`} x="0" y="-50%" width="100%" height="200%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.12" numOctaves="2" seed="3" result="noise">
              {!reduce && <animate attributeName="baseFrequency" dur="24s" values="0.012 0.12;0.02 0.16;0.012 0.12" repeatCount="indefinite" />}
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
            <feGaussianBlur stdDeviation="0.6" />
          </filter>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.stops[0][0]} stopOpacity="0" />
            <stop offset="42%" stopColor={t.stops[0][0]} stopOpacity={t.stops[0][1]} />
            <stop offset="54%" stopColor={t.stops[1][0]} stopOpacity={t.stops[1][1]} />
            <stop offset="72%" stopColor={t.stops[2][0]} stopOpacity={t.stops[2][1]} />
            <stop offset="100%" stopColor={t.stops[2][0]} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="1200" height="48" fill={`url(#g${id})`} filter={`url(#f${id})`} />
      </svg>
    </div>
  );
}
