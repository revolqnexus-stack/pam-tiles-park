"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import type { Space } from "@/data/categories";

/** How long the pointer must rest on a room before the photo changes */
const INTENT_MS = 160;

/**
 * Desktop "Shop by space": room names as a large index on the left, one
 * photograph on the right that changes to whichever room is hovered or
 * focused.
 *
 * Calm by design: a short rest is needed before the photo changes, so a
 * pointer passing down the list does not flick through every room. The new
 * photo fades in over the old one (which stays fully visible underneath, so
 * nothing flashes through) and then drifts slowly to rest.
 */
export function SpaceShowcase({ spaces }: { spaces: Space[] }) {
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<number | null>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const current = spaces[active];

  const show = (i: number) => {
    if (i === active) return;
    setPrevious(active);
    setActive(i);
  };
  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    pending.current = null;
  };
  const queue = (i: number) => {
    if (pending.current === i) return;
    cancel();
    pending.current = i;
    timer.current = setTimeout(() => show(i), INTENT_MS);
  };
  useEffect(() => cancel, []);

  // The whole spread steers the photo, not only the names: the pointer's
  // height picks the room whose row sits at that level, even over the photo.
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    let best = active;
    let gap = Infinity;
    rows.current.forEach((el, i) => {
      if (!el) return;
      const b = el.getBoundingClientRect();
      const d =
        e.clientY < b.top
          ? b.top - e.clientY
          : e.clientY > b.bottom
            ? e.clientY - b.bottom
            : 0;
      if (d < gap) {
        gap = d;
        best = i;
      }
    });
    if (best === active) cancel();
    else queue(best);
  };

  return (
    <section aria-labelledby="spaces-title" className="bg-chalk">
      <div
        className="mx-auto grid max-w-[90rem] grid-cols-12 gap-16 px-12 py-24"
        onPointerMove={onMove}
        onPointerLeave={cancel}
      >
        <div className="col-span-5 flex flex-col">
          <Reveal>
            <p className="eyebrow section-no text-olive">Shop by space</p>
            <h2 id="spaces-title" className="heading-2 mt-4 text-graphite">
              Tiles for every room <em>in the house.</em>
            </h2>
          </Reveal>
          <ul className="mt-12 flex flex-col">
            {spaces.map((s, i) => {
              const on = i === active;
              return (
                <li
                  key={s.id}
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                >
                  <Link
                    href={`/collections?space=${s.id}`}
                    onFocus={() => {
                      cancel();
                      show(i);
                    }}
                    className="group flex items-baseline gap-6 py-3"
                  >
                    <span
                      className={`caption-4 w-6 font-mono transition-colors duration-500 ease-soft ${on ? "text-bronze" : "text-taupe"}`}
                    >
                      0{i + 1}
                    </span>
                    <span
                      className={`heading-3 flex-1 transition-colors duration-500 ease-soft lg:text-4xl ${
                        on
                          ? "text-graphite"
                          : "text-taupe group-hover:text-ink-soft"
                      }`}
                    >
                      {s.name}
                      <span className="sr-only">. {s.description}</span>
                    </span>
                    <span
                      aria-hidden
                      className={`transition-[opacity,transform] duration-700 ease-soft ${on ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}
                    >
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <Reveal delay={0.08} className="col-span-7">
          <Link
            href={`/collections?space=${current.id}`}
            data-cursor="View"
            tabIndex={-1}
            aria-hidden
            className="group relative block aspect-[5/4] overflow-hidden rounded-3xl bg-stone"
          >
            {spaces.map((s, i) => {
              const isActive = i === active;
              const isPrevious = i === previous;
              // Active fades in on top; the previous photo holds underneath
              // at full opacity; the rest wait, hidden and slightly enlarged.
              const layer = isActive
                ? "z-20 opacity-100 transition-opacity duration-[1100ms] ease-soft motion-reduce:duration-300"
                : isPrevious
                  ? "z-10 opacity-100"
                  : "z-0 opacity-0";
              const drift =
                isActive || isPrevious
                  ? "scale-100 transition-transform duration-[2400ms] ease-soft"
                  : "scale-[1.06]";
              return (
                <div key={s.id} className={`absolute inset-0 ${layer}`}>
                  <div
                    className={`absolute inset-0 motion-reduce:scale-100 motion-reduce:transition-none ${drift}`}
                  >
                    <Photo
                      name={s.image}
                      alt=""
                      sizes="(min-width: 1440px) 760px, 55vw"
                    />
                  </div>
                </div>
              );
            })}
            <div className="absolute inset-x-4 bottom-4 z-30">
              <p
                key={current.id}
                className="glass-dark animate-[fade-up_700ms_var(--ease-soft)_both] max-w-sm rounded-2xl px-5 py-4 body-6 text-chalk motion-reduce:animate-none"
              >
                {current.description}
              </p>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
