"use client";

import AutoScroll from "embla-carousel-auto-scroll";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Star } from "lucide-react";
import { useReducedMotion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { Reveal } from "@/components/ui/reveal";
import { googleUrl, rating, reviewCount, reviews, type Review } from "@/data/reviews";

/** Pixels per frame, about 36 px a second: slow enough to read while it moves */
const SPEED = 0.6;

function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className={`relative ${size}`}>
            <Star aria-hidden className={`absolute inset-0 ${size} text-stone`} fill="currentColor" strokeWidth={0} />
            {fill > 0 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                <Star aria-hidden className={`${size} text-[#f4b400]`} fill="currentColor" strokeWidth={0} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

function GoogleLogo({ className }: { className: string }) {
  return <Image src="/svg/google.svg" alt="" width={268} height={274} className={className} unoptimized />;
}

/**
 * Google reviews: a compact summary and an Embla carousel that glides
 * continuously in a loop. It pauses while the visitor hovers, focuses, drags,
 * touches or presses pause, and resumes afterwards. Arrows and keys jump a
 * card at a time. Reduced motion keeps it still.
 */
export function GoogleReviews() {
  const reduce = useReducedMotion();
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, align: "start", slidesToScroll: 1, duration: 32, dragFree: true }, [
    AutoScroll({ speed: SPEED, startDelay: 0, playOnInit: false, stopOnInteraction: false, stopOnMouseEnter: false, stopOnFocusIn: false }),
  ]);

  const [selected, setSelected] = useState(0);
  const [inView, setInView] = useState<number[]>([0, 1, 2]);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [canScroll, setCanScroll] = useState(true);
  // True from a drag or arrow press until the carousel settles
  const [moving, setMoving] = useState(false);

  const shouldPlay = !reduce && !userPaused && !hovered && !focused && !touching && !moving && canScroll;

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    const onView = () => setInView(embla.slidesInView());
    const onInit = () => setCanScroll(embla.canScrollNext());
    onSelect();
    onView();
    onInit();
    const onDrag = () => setMoving(true);
    const onSettle = () => setMoving(false);
    embla.on("select", onSelect).on("slidesInView", onView).on("reInit", onInit).on("reInit", onSelect).on("pointerDown", onDrag).on("settle", onSettle);
    return () => {
      embla.off("select", onSelect).off("slidesInView", onView).off("reInit", onInit).off("reInit", onSelect).off("pointerDown", onDrag).off("settle", onSettle);
    };
  }, [embla]);

  useEffect(() => {
    const auto = embla?.plugins().autoScroll;
    if (!auto) return;
    if (shouldPlay && !auto.isPlaying()) auto.play();
    else if (!shouldPlay && auto.isPlaying()) auto.stop();
  }, [embla, shouldPlay]);

  const step = useCallback(
    (dir: 1 | -1) => {
      if (!embla) return;
      setMoving(true);
      embla.plugins().autoScroll?.stop();
      if (dir > 0) embla.scrollNext();
      else embla.scrollPrev();
    },
    [embla],
  );
  const prev = useCallback(() => step(-1), [step]);
  const next = useCallback(() => step(1), [step]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  const total = reviews.length;
  const progress = total ? ((selected + 1) / total) * 100 : 0;
  const shownCount = reviewCount ?? null;

  return (
    <section aria-labelledby="google-reviews-title" className="overflow-hidden bg-chalk">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Summary */}
          <Reveal className="flex flex-col gap-6 lg:col-span-4 xl:col-span-3">
            <div className="flex items-center gap-3">
              <GoogleLogo className="size-8" />
              <p id="google-reviews-title" className="eyebrow section-no text-graphite">
                Google reviews
              </p>
            </div>
            {rating !== null && (
              <div className="flex items-end gap-4">
                <span className="heading-1 leading-none tabular-nums">{rating.toFixed(1)}</span>
                <span className="flex flex-col gap-1.5 pb-1">
                  <Stars value={rating} size="size-5" />
                  {shownCount !== null && <span className="caption-5 text-ink-soft tabular-nums">{shownCount.toLocaleString("en-IN")} reviews</span>}
                </span>
              </div>
            )}
            {rating === null && shownCount !== null && <p className="body-5 text-ink-soft tabular-nums">{shownCount.toLocaleString("en-IN")} reviews</p>}
            <h2 className="heading-3 text-balance">
              What families say <em>after the tiles go down.</em>
            </h2>
            {googleUrl && (
              <a
                href={googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-graphite/40 px-5 button-sm uppercase tracking-[0.14em] text-graphite transition-colors duration-300 ease-soft hover:bg-graphite hover:text-chalk active:scale-[0.98]"
              >
                Read all on Google
                <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />
              </a>
            )}
          </Reveal>

          {/* Carousel */}
          <div className="min-w-0 lg:col-span-8 xl:col-span-9">
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Google reviews"
              tabIndex={0}
              onKeyDown={onKey}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setFocused(true)}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
              onTouchStart={() => setTouching(true)}
              onTouchEnd={() => setTouching(false)}
              onTouchCancel={() => setTouching(false)}
              className="@container rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
            >
              <div ref={emblaRef} className="reviews-fade overflow-hidden">
                <ul className="-ml-4 flex touch-pan-y">
                  {reviews.map((r, i) => (
                    <li
                      key={r.id}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${i + 1} of ${total}`}
                      className={`min-w-0 shrink-0 grow-0 basis-[87%] pl-4 transition-opacity duration-500 ease-soft @min-[40rem]:basis-1/2 @min-[60rem]:basis-1/3 ${
                        inView.includes(i) ? "opacity-100" : "opacity-40"
                      }`}
                    >
                      <ReviewCard review={r} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Controls */}
            <div className="mt-8 flex items-center gap-4">
              <div className="relative h-px flex-1 overflow-hidden bg-line" aria-hidden>
                <span className="absolute inset-y-0 left-0 bg-graphite transition-[width] duration-500 ease-soft" style={{ width: `${progress}%` }} />
              </div>
              <span className="caption-4 text-ink-soft tabular-nums" aria-live="polite">
                {String(selected + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <div className="flex gap-2">
                {!reduce && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={userPaused ? "Play reviews" : "Pause reviews"}
                    aria-pressed={userPaused}
                    className="grid size-11 place-items-center rounded-full ring-1 ring-line transition-colors duration-300 ease-soft hover:bg-graphite hover:text-chalk hover:ring-graphite active:scale-95"
                  >
                    {userPaused ? <Play aria-hidden className="size-4 translate-x-px" strokeWidth={1.5} /> : <Pause aria-hidden className="size-4" strokeWidth={1.5} />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous review"
                  className="grid size-11 place-items-center rounded-full ring-1 ring-line transition-colors duration-300 ease-soft hover:bg-graphite hover:text-chalk hover:ring-graphite active:scale-95"
                >
                  <ChevronLeft aria-hidden className="size-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next review"
                  className="grid size-11 place-items-center rounded-full ring-1 ring-line transition-colors duration-300 ease-soft hover:bg-graphite hover:text-chalk hover:ring-graphite active:scale-95"
                >
                  <ChevronRight aria-hidden className="size-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="flex h-full min-h-72 flex-col gap-5 rounded-2xl bg-ivory p-6 shadow-[0_18px_40px_-28px_rgb(43_34_28/0.35)] ring-1 ring-line/80 md:p-7">
      <header className="flex items-center gap-3">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-olive font-serif text-xl text-chalk uppercase">
          {review.author.trim().charAt(0)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="title-3 block break-words">{review.author}</span>
          <span className="mt-1 block">
            <Stars value={review.rating} />
          </span>
        </span>
        <GoogleLogo className="size-5 shrink-0" />
      </header>
      <blockquote className="text-lg text-graphite text-pretty">“{review.text}”</blockquote>
    </article>
  );
}
