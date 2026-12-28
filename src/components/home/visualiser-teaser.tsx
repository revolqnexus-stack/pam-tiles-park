"use client";

import { useInView, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

const STEPS = [
  { n: "01", t: "Upload a photo of your room" },
  { n: "02", t: "We find the floor and keep your furniture in front" },
  { n: "03", t: "Try tiles at real size, under your room's own light" },
];

/**
 * Home teaser for the room visualiser: a before/after of a real engine
 * render. Drag (or use the arrow keys) to compare; on first view the divider
 * sweeps once so the change is noticed without a click.
 */
export function VisualiserTeaser() {
  const reduce = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const seen = useInView(frame, { once: true, amount: 0.5 });
  const [pos, setPos] = useState(50);
  const touched = useRef(false);

  useEffect(() => {
    if (!seen || reduce) return;
    let raf = 0;
    const t0 = performance.now();
    // 50 -> 82 -> 18 -> 50 over 2.6 s, eased, unless the visitor takes over
    const tick = (now: number) => {
      if (touched.current) return;
      const k = Math.min((now - t0) / 2600, 1);
      setPos(50 + 32 * Math.sin(k * Math.PI * 2) * (1 - k * 0.15));
      if (k < 1) raf = requestAnimationFrame(tick);
      else setPos(50);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduce]);

  const fromPointer = (clientX: number) => {
    const r = frame.current?.getBoundingClientRect();
    if (!r) return;
    touched.current = true;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <section
      aria-labelledby="visualiser-teaser-title"
      className="on-dark bg-graphite text-chalk"
    >
      <div className="mx-auto grid max-w-[90rem] gap-12 px-6 py-20 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12">
        <div className="lg:col-span-4">
          <Reveal>
            <p className="eyebrow section-no text-stone">
              Room visualiser · Beta
            </p>
            <h2
              id="visualiser-teaser-title"
              className="heading-2 mt-4 text-balance"
            >
              See the floor <em>in your own room.</em>
            </h2>
            <p className="body-3 mt-6 max-w-md text-pretty text-chalk/75">
              Upload a photo and the visualiser finds the floor, keeps your sofa
              and table in front, and lays the tile at its real size with your
              room&apos;s own light and shadows.
            </p>
          </Reveal>
          <ol className="mt-10 flex flex-col border-b border-chalk/15">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 0.06}>
                <div className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-chalk/15 py-4">
                  <span className="caption-4 pt-0.5 font-mono text-bronze">
                    {s.n}
                  </span>
                  <span className="body-5 text-chalk/90">{s.t}</span>
                </div>
              </Reveal>
            ))}
          </ol>
          <Reveal delay={0.2} className="mt-10">
            <ButtonLink href="/visualiser" variant="light">
              Try it with your photo
            </ButtonLink>
          </Reveal>
        </div>

        <Reveal delay={0.08} className="max-lg:order-first lg:col-span-8">
          <div
            ref={frame}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              fromPointer(e.clientX);
            }}
            onPointerMove={(e) => e.buttons && fromPointer(e.clientX)}
            className="relative aspect-[3/2] cursor-ew-resize touch-pan-y overflow-hidden rounded-3xl bg-ink-soft select-none"
          >
            <Image
              src="/visualiser/teaser-after-1400.webp"
              alt="The same living room with a pale marble tile floor laid by the visualiser, furniture and sunlight kept"
              fill
              sizes="(min-width: 1024px) 60vw, 92vw"
              className="pointer-events-none object-cover"
              draggable={false}
            />
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
            >
              <Image
                src="/visualiser/teaser-before-1400.webp"
                alt="A living room photo with its original oak floor"
                fill
                sizes="(min-width: 1024px) 60vw, 92vw"
                className="pointer-events-none object-cover"
                draggable={false}
              />
            </div>
            {/* Divider and handle */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 w-px bg-chalk/80"
              style={{ left: `${pos}%` }}
            >
              <span className="glass-dark absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full text-chalk">
                ⇆
              </span>
            </div>
            <span className="glass-dark pointer-events-none absolute top-4 left-4 rounded-full px-3 py-1.5 caption-4 uppercase tracking-[0.14em]">
              Before
            </span>
            <span className="glass-dark pointer-events-none absolute top-4 right-4 rounded-full px-3 py-1.5 caption-4 uppercase tracking-[0.14em]">
              After
            </span>
            {/* Keyboard and screen reader control over the same position */}
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(pos)}
              onChange={(e) => {
                touched.current = true;
                setPos(+e.target.value);
              }}
              aria-label="Compare before and after"
              className="absolute inset-0 size-full cursor-ew-resize opacity-0"
            />
          </div>
          <p className="caption-5 mt-4 text-chalk/55">
            An actual output of the visualiser on a photo it had not seen
            before. Sample tile, not a showroom product.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
