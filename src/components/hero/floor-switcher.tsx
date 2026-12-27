"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { heroFloors } from "@/data/renders";

/**
 * Hero floor switcher. The alternate floors are pre-rendered stills of the
 * same room (scripts/render-tiles.py), stacked over the photograph and
 * crossfaded with opacity only. They start loading once the page has settled,
 * or as soon as someone reaches for a swatch, so the hero photo stays the
 * first thing the browser fetches.
 */
export type FloorState = ReturnType<typeof useFloorSwitcher>;

export function useFloorSwitcher() {
  // 0 is the floor as photographed; 1..n index into heroFloors
  const [active, setActive] = useState(0);
  const [warm, setWarm] = useState(false);
  // True once the visitor has switched at least once (no sweep on first paint)
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    const start = () => setWarm(true);
    if (document.readyState === "complete") {
      const t = window.setTimeout(start, 1200);
      return () => window.clearTimeout(t);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  const warmUp = useCallback(() => setWarm(true), []);
  const choose = useCallback(
    (i: number) => {
      if (i !== active) setChanged(true);
      setActive(i);
    },
    [active],
  );
  return { active, setActive: choose, warm, warmUp, changed };
}

export function FloorLayers({ state }: { state: FloorState }) {
  if (!state.warm) return null;
  return (
    <>
      {/* A band of soft light passes over the room each time the floor changes */}
      <span
        key={state.active}
        aria-hidden
        className={`floor-sweep pointer-events-none absolute inset-0 z-10 ${state.changed ? "" : "hidden"}`}
      />
      {heroFloors.map((floor, i) => (
        <Image
          key={floor.slug}
          src={floor.src}
          alt=""
          fill
          sizes="(max-width: 767px) 220vw, 100vw"
          loading="eager"
          className={`object-cover object-[30%_center] transition-opacity duration-1000 ease-soft ${
            state.active === i + 1 ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </>
  );
}

const swatchRing = (on: boolean) =>
  `relative block size-9 overflow-hidden rounded-full ring-1 transition-[box-shadow,transform] duration-300 ease-soft ${
    on ? "ring-2 ring-chalk ring-offset-2 ring-offset-graphite" : "ring-chalk/40 group-hover/sw:scale-105"
  }`;

export function FloorSwitcher({ state }: { state: FloorState }) {
  const { active, setActive, warmUp } = state;
  const current = active === 0 ? null : heroFloors[active - 1];

  return (
    <div
      className="glass-dark w-full max-w-sm self-start rounded-3xl p-4 sm:w-auto lg:self-end"
      onPointerEnter={warmUp}
      onFocusCapture={warmUp}
      onTouchStart={warmUp}
    >
      <p id="floor-label" className="caption-4 uppercase tracking-[0.14em] text-chalk/70">
        Try a floor
      </p>
      <div role="group" aria-labelledby="floor-label" className="mt-2 flex items-center gap-1">
        <button
          type="button"
          onClick={() => setActive(0)}
          aria-pressed={active === 0}
          aria-label="Pale oak, as photographed"
          title="Pale oak, as photographed"
          className="group/sw grid size-11 place-items-center rounded-full active:scale-95"
        >
          <span className={swatchRing(active === 0)}>
            {/* A tight crop of the photographed floor */}
            <Photo name="heroLiving" alt="" sizes="96px" className="origin-[18%_100%] scale-[6]" />
          </span>
        </button>
        {heroFloors.map((floor, i) => (
          <button
            key={floor.slug}
            type="button"
            onClick={() => setActive(i + 1)}
            aria-pressed={active === i + 1}
            aria-label={floor.name}
            title={floor.name}
            className="group/sw grid size-11 place-items-center rounded-full active:scale-95"
          >
            <span className={swatchRing(active === i + 1)}>
              <Photo name={floor.image} alt="" sizes="48px" />
            </span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-2 flex min-h-5 items-baseline gap-3 body-6 text-chalk/85">
        {current ? (
          <>
            <span>{current.name}</span>
            <Link
              href={`/collections/${current.slug}`}
              className="caption-4 uppercase tracking-[0.14em] text-chalk underline underline-offset-4 transition-colors duration-300 ease-soft hover:text-stone"
            >
              View tile
            </Link>
          </>
        ) : (
          <span>Pale oak, as photographed</span>
        )}
      </p>
    </div>
  );
}
