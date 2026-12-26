"use client";

import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import type { Space } from "@/data/categories";

/**
 * Desktop "Shop by space": room names as a large index on the left, one
 * photograph on the right that changes to whichever room is hovered or
 * focused. Photos crossfade on opacity only.
 */
export function SpaceShowcase({ spaces }: { spaces: Space[] }) {
  const [active, setActive] = useState(0);
  const current = spaces[active];

  return (
    <section aria-labelledby="spaces-title" className="bg-chalk">
      <div className="mx-auto grid max-w-[90rem] grid-cols-12 gap-16 px-12 py-24">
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
                <li key={s.id}>
                  <Link
                    href={`/collections?space=${s.id}`}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex items-baseline gap-6 py-3"
                  >
                    <span className={`caption-4 w-6 font-mono transition-colors duration-300 ease-soft ${on ? "text-bronze" : "text-taupe"}`}>0{i + 1}</span>
                    <span
                      className={`heading-3 flex-1 transition-colors duration-500 ease-soft lg:text-4xl ${
                        on ? "text-graphite" : "text-taupe group-hover:text-ink-soft"
                      }`}
                    >
                      {s.name}
                      <span className="sr-only">. {s.description}</span>
                    </span>
                    <span aria-hidden className={`transition-[opacity,transform] duration-500 ease-soft ${on ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}>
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
            {spaces.map((s, i) => (
              <div
                key={s.id}
                className={`absolute inset-0 transition-[opacity,transform] duration-700 ease-soft ${i === active ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
              >
                <Photo name={s.image} alt="" sizes="(min-width: 1440px) 760px, 55vw" />
              </div>
            ))}
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-6">
              <p className="glass-dark max-w-sm rounded-2xl px-5 py-4 body-6 text-chalk">
                {current.description}
              </p>
            </div>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
