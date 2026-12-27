"use client";

import { Pause, Play } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * Full width film straight under the hero. Shown whole: 16:9, no crop, no
 * overlay, every frame of the source. Muted, looping, and playing only while
 * on screen. Reduced motion starts paused on the poster.
 */
export function HeroFilm() {
  const ref = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLElement>(null);
  // Opens from a rounded frame to the full width as it scrolls into view
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "start 0.15"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const reduce = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const wants = choice ?? !reduce;
  const play = visible && wants;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (play) el.play().catch(() => setChoice(false));
    else el.pause();
  }, [play]);

  return (
    <section ref={stage} aria-label="Bathroom design film" className="overflow-hidden bg-graphite">
      <motion.div style={reduce ? undefined : { scale, borderRadius: radius }} className="relative aspect-video w-full overflow-hidden will-change-transform">
        <video
          ref={ref}
          className="absolute inset-0 size-full object-contain"
          poster="/video/vertis-poster.webp"
          muted
          loop
          playsInline
          preload="metadata"
          aria-label="Film of bathroom designs"
        >
          <source src="/video/vertis-540.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/video/vertis-720.mp4" type="video/mp4" media="(max-width: 1279px)" />
          <source src="/video/vertis-1080.mp4" type="video/mp4" />
        </video>
        <button
          type="button"
          onClick={() => setChoice(!wants)}
          aria-label={wants ? "Pause film" : "Play film"}
          aria-pressed={!wants}
          className="glass-dark absolute left-4 bottom-4 grid size-11 place-items-center rounded-full text-chalk transition-transform duration-300 ease-soft hover:scale-105 active:scale-95 md:left-6 md:bottom-6"
        >
          {wants ? <Pause aria-hidden className="size-4" strokeWidth={1.5} /> : <Play aria-hidden className="size-4 translate-x-px" strokeWidth={1.5} />}
        </button>
      </motion.div>
    </section>
  );
}
