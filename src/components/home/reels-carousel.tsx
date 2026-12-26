"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { reels, type Reel } from "@/data/reels";

/**
 * Shop by reels: a swipeable row of 9:16 cards. Real videos play muted only
 * while on screen. Until the showroom sends its videos, cards show a still
 * with a slow zoom and the row says so.
 */
export function ReelsCarousel() {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const hasVideo = reels.some((r) => r.video);

  const update = () => {
    const el = row.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };

  const scrollBy = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 240) + 16) * 2, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="reels-title" className="on-dark overflow-hidden bg-graphite text-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow section-no text-stone">Shop by reels</p>
            <h2 id="reels-title" className="heading-2 mt-4 max-w-2xl text-balance">
              Walk the showroom <em>from your phone.</em>
            </h2>
            {!hasVideo && <p className="caption-5 mt-4 text-chalk/60">Showroom reels are coming soon. Stills below are illustrative.</p>}
          </div>
          <div className="hidden gap-2 md:flex">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              disabled={edge.start}
              aria-label="Previous reels"
              className="grid size-11 place-items-center rounded-full ring-1 ring-chalk/30 transition-colors duration-300 ease-soft hover:bg-chalk hover:text-graphite disabled:opacity-30"
            >
              <ChevronLeft aria-hidden className="size-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              disabled={edge.end}
              aria-label="Next reels"
              className="grid size-11 place-items-center rounded-full ring-1 ring-chalk/30 transition-colors duration-300 ease-soft hover:bg-chalk hover:text-graphite disabled:opacity-30"
            >
              <ChevronRight aria-hidden className="size-4" strokeWidth={1.5} />
            </button>
          </div>
        </Reveal>

        <ul
          ref={row}
          onScroll={update}
          className="-mx-6 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 scrollbar-none md:mt-16 lg:-mx-12 lg:px-12"
        >
          {reels.map((r, i) => (
            <li key={r.id} className="w-[62vw] max-w-64 shrink-0 snap-start sm:w-56">
              <ReelCard reel={r} index={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ReelCard({ reel, index }: { reel: Reel; index: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.6 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <article className="group relative aspect-[9/16] overflow-hidden rounded-3xl bg-ink-soft">
      {reel.video ? (
        <video ref={ref} src={reel.video} muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover" aria-label={reel.title} />
      ) : (
        <div className="reel-still absolute inset-0" style={{ animationDelay: `${-index * 2.3}s` }}>
          <Photo name={reel.poster} alt="" sizes="256px" />
        </div>
      )}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-graphite/80 to-transparent" />
      <span className="glass-dark absolute top-3 left-3 grid size-9 place-items-center rounded-full">
        <Play aria-hidden className="size-3.5 translate-x-px fill-current" strokeWidth={1.5} />
      </span>
      {!reel.video && (
        <span className="glass-dark absolute top-3 right-3 rounded-full px-2.5 py-1 caption-5 text-chalk/85">Coming soon</span>
      )}
      <h3 className="absolute inset-x-4 bottom-4 title-3 text-balance">{reel.title}</h3>
    </article>
  );
}
