"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { EASE } from "@/components/ui/reveal";

const KEY = "sst:intro:v1";
const COLS = 8;
const ROWS = 5;

/**
 * First visit only: the hero opens as a laid floor of graphite tiles that
 * lift away in a diagonal wave, revealing the room. Opacity and transform
 * only; skipped under reduced motion and on later visits in the session.
 */
export function TileIntro() {
  const reduce = useReducedMotion();
  const [play, setPlay] = useState<boolean | null>(null);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {
      // Storage blocked: play once per page load
    }
    // Read after hydration so the server and client markup match
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlay(!seen);
  }, []);

  if (reduce || play === false) return null;

  const cells = Array.from({ length: COLS * ROWS }, (_, i) => ({ c: i % COLS, r: Math.floor(i / COLS) }));
  return (
    <div
      aria-hidden
      className="intro-failsafe pointer-events-none absolute inset-0 z-20 grid gap-px"
      style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}
    >
      {cells.map(({ c, r }) => (
        <motion.span
          key={`${c}-${r}`}
          className="block bg-graphite"
          initial={{ opacity: 1, scale: 1.01 }}
          animate={play ? { opacity: 0, scale: 0.92 } : { opacity: 1 }}
          // Diagonal wave from the bottom left corner, as if laid from the door
          transition={{ duration: 0.7, ease: EASE, delay: 0.15 + ((ROWS - 1 - r) + c) * 0.045 }}
        />
      ))}
    </div>
  );
}
