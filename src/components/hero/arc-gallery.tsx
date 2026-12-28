"use client";

import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pause, Play } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent as RPointerEvent,
  type WheelEvent,
} from "react";
import { Photo } from "@/components/ui/photo";

/** `swatch` shows the surface itself beside the name; `tag` names the brand instead. */
export type ArcItem = {
  href: string;
  name: string;
  image: string;
  swatch?: string;
  tag?: string;
};

/*
 * Geometry. We look at the inside of a cylinder: the centre card is the
 * smallest and flat, cards grow and turn inward toward both edges.
 *
 * For a card at offset d from the centre (fractional while moving):
 *   scale  S(|d|)  from SCALE, interpolated   1, 1.15, 1.55, 1.9, 2.2
 *   turn   R(|d|)  from TURN (degrees)        0, 12, 26, 38, 46
 *   x(d) = sign(d) * integral 0..|d| of (visible width + gap)
 *          visible width = W * S * cos(R), so gaps stay even as cards turn.
 * The card is centred vertically, then: translateX(x) perspective rotateY scale.
 */
const SCALE = [1, 1.15, 1.55, 1.9, 2.2, 2.4];
const TURN = [0, 12, 26, 38, 46, 50];
const STEP = 0.02;
/** Autoplay speed in cards per second, the hold after an interaction, and the ease in */
const SPEED = 0.22;
const RESUME_MS = 3000;
const RAMP_MS = 1200;
const MAX_T = 6;

function lerpTable(table: number[], t: number) {
  const c = Math.min(Math.max(t, 0), table.length - 1);
  const i = Math.floor(c);
  const f = c - i;
  return i >= table.length - 1
    ? table[table.length - 1]
    : table[i] + (table[i + 1] - table[i]) * f;
}

/*
 * Phones: one large centre card with a neighbour cropped on each side. The
 * curve is gentler in height and steeper in turn, so the neighbours read as
 * panels curving away rather than as small cards. Desktop tables above are
 * untouched.
 */
const SCALE_M = [1, 1.1, 1.24, 1.36, 1.46, 1.54];
const TURN_M = [0, 24, 38, 46, 50, 52];

type Geometry = {
  W: number;
  H: number;
  gap: number;
  xs: Float32Array;
  unit: number;
  scale: number[];
  turn: number[];
};

function measure(width: number, height: number): Geometry {
  const mobile = width < 768;
  const scale = mobile ? SCALE_M : SCALE;
  const turn = mobile ? TURN_M : TURN;
  let W: number;
  let H: number;
  if (mobile) {
    // As large as the stage allows: the first neighbour (scale 1.1) must fit
    // its height, and the centre card stays under half the screen width.
    H = Math.min((height * 0.9) / scale[1], width * 0.5 * 1.3);
    W = H / 1.3;
  } else {
    W = Math.min(210, Math.max(120, width * 0.125));
    H = W * 1.25;
  }
  const gap = Math.round(W * (mobile ? 0.07 : 0.09));
  // Cumulative x, sampled every STEP, by trapezoid integration
  const n = Math.ceil(MAX_T / STEP) + 1;
  const xs = new Float32Array(n);
  const visible = (t: number) =>
    W * lerpTable(scale, t) * Math.cos((lerpTable(turn, t) * Math.PI) / 180) +
    gap;
  for (let k = 1; k < n; k++)
    xs[k] =
      xs[k - 1] + ((visible((k - 1) * STEP) + visible(k * STEP)) / 2) * STEP;
  return { W, H, gap, xs, unit: xs[Math.round(1 / STEP)], scale, turn };
}

function xAt(g: Geometry, d: number) {
  const t = Math.min(Math.abs(d), MAX_T) / STEP;
  const i = Math.floor(t);
  const f = t - i;
  const v =
    i + 1 < g.xs.length
      ? g.xs[i] + (g.xs[i + 1] - g.xs[i]) * f
      : g.xs[g.xs.length - 1];
  return Math.sign(d) * v;
}

/** Signed distance from the centre on a loop of n cards, in (−n/2, n/2] */
function wrap(d: number, n: number) {
  const m = ((d % n) + n) % n;
  return m > n / 2 ? m - n : m;
}

/**
 * Curved hero gallery. Drag, swipe, trackpad or arrow keys move it; it
 * snaps to the nearest card and loops endlessly. Click a side card to bring
 * it to the centre; click the centre card to open its collection. Every
 * frame writes transforms straight to the cards, so nothing re-renders
 * while it moves.
 */
export function ArcGallery({
  items,
  label = "Categories",
}: {
  items: ArcItem[];
  label?: string;
}) {
  const n = items.length;
  const reduce = useReducedMotion();
  const router = useRouter();
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const geo = useRef<Geometry | null>(null);
  const pos = useRef(0);
  const target = useRef(0);
  const frame = useRef(0);
  const last = useRef(0);
  const drag = useRef<{
    x: number;
    pos: number;
    t: number;
    v: number;
    moved: boolean;
  } | null>(null);
  const wheel = useRef(0);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  // Autoplay: a slow continuous glide around the arc
  const [playing, setPlaying] = useState(true);
  const auto = useRef({
    on: true,
    hover: false,
    focus: false,
    visible: false,
    resumeAt: 0,
    ramp: 0,
  });

  const paint = useCallback(() => {
    const g = geo.current;
    if (!g) return;
    cards.current.forEach((el, i) => {
      if (!el) return;
      const d = wrap(i - pos.current, n);
      const t = Math.abs(d);
      if (t > 4.6) {
        el.style.visibility = "hidden";
        return;
      }
      el.style.visibility = "visible";
      const s = lerpTable(g.scale, t);
      const r = -Math.sign(d) * lerpTable(g.turn, t);
      el.style.transform = `translate3d(${xAt(g, d).toFixed(1)}px,0,0) perspective(${(g.W * 7).toFixed(0)}px) rotateY(${r.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      el.style.opacity = String(t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6)));
      el.style.zIndex = String(100 - Math.round(t * 10));
    });
    const a = ((Math.round(pos.current) % n) + n) % n;
    setActive((prev) => (prev === a ? prev : a));
  }, [n]);

  /*
   * One animation loop. While autoplay may run, the arc glides at SPEED
   * cards a second, easing in from rest. Otherwise it eases toward the snap
   * target and stops once settled. Any interaction holds the glide for
   * RESUME_MS, hovering or focusing holds it until the pointer or focus leaves.
   */
  const kick = useCallback(() => {
    if (frame.current) return;
    last.current = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - (last.current || now));
      last.current = now;
      const a = auto.current;
      const mayGlide = a.on && a.visible && !reduce && !document.hidden;
      const gliding =
        mayGlide &&
        !a.hover &&
        !a.focus &&
        !drag.current &&
        performance.now() >= a.resumeAt;
      if (gliding) {
        a.ramp = Math.min(1, a.ramp + dt / RAMP_MS);
        const ease = a.ramp * a.ramp * (3 - 2 * a.ramp);
        // Ease the last snap out first, then glide
        pos.current +=
          (target.current - pos.current) * (1 - Math.exp(-dt / 120));
        pos.current += (SPEED * ease * dt) / 1000;
        target.current = pos.current;
      } else {
        a.ramp = 0;
        if (!drag.current) {
          const k = reduce ? 1 : 1 - Math.exp(-dt / 120);
          pos.current += (target.current - pos.current) * k;
          if (Math.abs(target.current - pos.current) < 0.0005)
            pos.current = target.current;
        }
      }
      paint();
      const busy = drag.current || pos.current !== target.current || mayGlide;
      frame.current = busy ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  }, [paint, reduce]);

  /** Stop gliding on the nearest card and wait before gliding again */
  const hold = useCallback(
    (ms = RESUME_MS) => {
      auto.current.resumeAt = performance.now() + ms;
      target.current = Math.round(pos.current);
      kick();
    },
    [kick],
  );

  const goTo = useCallback(
    (next: number) => {
      auto.current.resumeAt = performance.now() + RESUME_MS;
      target.current = next;
      kick();
    },
    [kick],
  );

  // Only glide while the hero is on screen and the tab is visible
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      auto.current.visible = e.isIntersecting;
      if (e.isIntersecting) kick();
    });
    io.observe(el);
    const onVis = () => !document.hidden && kick();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [kick]);

  const togglePlay = () => {
    const next = !playing;
    setPlaying(next);
    auto.current.on = next;
    if (next) auto.current.resumeAt = 0;
    else target.current = Math.round(pos.current);
    kick();
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      geo.current = measure(el.clientWidth, el.clientHeight);
      const { W, H } = geo.current;
      cards.current.forEach((c) => {
        if (!c) return;
        c.style.width = `${W}px`;
        c.style.height = `${H}px`;
        c.style.marginLeft = `${-W / 2}px`;
        c.style.marginTop = `${-H / 2}px`;
      });
      paint();
      setReady(true);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [paint]);

  // Dragging: window listeners, so clicks on the cards still reach the links
  const onPointerDown = (e: RPointerEvent) => {
    if (e.button !== 0) return;
    drag.current = {
      x: e.clientX,
      pos: pos.current,
      t: performance.now(),
      v: 0,
      moved: false,
    };
    kick();
    const move = (ev: PointerEvent) => {
      const d = drag.current;
      const g = geo.current;
      if (!d || !g) return;
      const dx = ev.clientX - d.x;
      if (Math.abs(dx) > 6) d.moved = true;
      const now = performance.now();
      const next = d.pos - dx / g.unit;
      d.v = (next - pos.current) / Math.max(1, now - d.t);
      d.t = now;
      pos.current = next;
    };
    const up = () => {
      const d = drag.current;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!d) return;
      // Throw: project the release speed a little way, then snap
      const throwBy = Math.max(-3, Math.min(3, d.v * 220));
      target.current = Math.round(pos.current + throwBy);
      auto.current.resumeAt = performance.now() + RESUME_MS;
      // Keep `moved` readable by the click that follows this pointerup
      setTimeout(() => {
        drag.current = null;
        kick();
      }, 0);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onCardClick = (e: MouseEvent, i: number) => {
    if (drag.current?.moved) {
      e.preventDefault();
      return;
    }
    const d = Math.round(wrap(i - target.current, n));
    if (d !== 0) {
      e.preventDefault();
      goTo(target.current + d);
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(Math.round(target.current) + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(Math.round(target.current) - 1);
    } else if (e.key === "Enter" && e.target === stage.current) {
      router.push(items[active].href);
    }
  };

  // Sideways trackpad swipes step one card per 80px of travel
  const onWheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    wheel.current += e.deltaX;
    if (Math.abs(wheel.current) >= 80) {
      goTo(Math.round(target.current) + Math.sign(wheel.current));
      wheel.current = 0;
    }
  };

  const current = items[active];

  return (
    <div
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        auto.current.hover = true;
        hold(0);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        auto.current.hover = false;
        auto.current.resumeAt = performance.now() + 600;
        kick();
      }}
      onFocusCapture={() => {
        auto.current.focus = true;
        hold(0);
      }}
      onBlurCapture={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
        auto.current.focus = false;
        kick();
      }}
      className="relative flex flex-col max-md:min-h-0 max-md:flex-1 max-md:max-h-[calc(71.5vw+5rem)] md:h-full"
    >
      {/* Active category, set clearly above the centre card */}
      <div className="pointer-events-none relative z-[200] flex justify-center">
        <div className="md:relative">
          <Link
            href={current.href}
            // Announce changes only when the visitor moves it, not on every autoplay step
            aria-live={playing ? "off" : "polite"}
            className="glass-dark pointer-events-auto group/a inline-flex min-h-11 items-center gap-3 rounded-full py-2 pr-5 pl-4 text-chalk transition-transform duration-300 ease-soft hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="caption-4 font-mono text-chalk/60 tabular-nums">
              {String(active + 1).padStart(2, "0")} /{" "}
              {String(n).padStart(2, "0")}
            </span>
            <span className="title-3">{current.name}</span>
            <span
              aria-hidden
              className="transition-transform duration-500 ease-soft group-hover/a:translate-x-1"
            >
              →
            </span>
          </Link>
          {!reduce && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause the gallery" : "Play the gallery"}
              aria-pressed={!playing}
              className="glass-dark pointer-events-auto absolute top-0 right-5 grid size-11 place-items-center rounded-full text-chalk transition-transform duration-300 ease-soft hover:scale-105 active:scale-95 md:right-auto md:left-full md:ml-3"
            >
              {playing ? (
                <Pause aria-hidden className="size-4" strokeWidth={1.5} />
              ) : (
                <Play
                  aria-hidden
                  className="size-4 translate-x-px"
                  strokeWidth={1.5}
                />
              )}
            </button>
          )}
        </div>
      </div>

      <div
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${label}. Use the left and right arrow keys to browse.`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        onWheel={onWheel}
        className={`relative cursor-grab touch-pan-y max-md:mt-2 max-md:min-h-48 max-md:max-h-[calc(71.5vw+1.5rem)] flex-1 select-none outline-none transition-opacity duration-700 ease-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chalk/60 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
      >
        {items.map((it, i) => {
          const isActive = i === active;
          return (
            <Link
              key={it.href + it.name}
              ref={(el) => {
                cards.current[i] = el;
              }}
              href={it.href}
              draggable={false}
              tabIndex={isActive ? 0 : -1}
              aria-label={isActive ? `Open ${it.name}` : `Show ${it.name}`}
              onClick={(e) => onCardClick(e, i)}
              onFocus={() => {
                const d = Math.round(wrap(i - target.current, n));
                if (d) goTo(target.current + d);
              }}
              style={{ visibility: "hidden" }}
              className="absolute top-1/2 left-1/2 block overflow-hidden rounded-xl bg-ink-soft shadow-[0_24px_48px_-24px_rgb(0_0_0/0.7)] ring-1 ring-chalk/25 will-change-transform focus-visible:ring-2 focus-visible:ring-chalk"
            >
              <Photo
                name={it.image}
                alt=""
                draggable={false}
                sizes="(max-width: 767px) 280px, 440px"
                className="pointer-events-none"
              />
              {/* What this card sells, readable as it glides past */}
              <span className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-lg bg-graphite/55 py-1.5 pr-2.5 pl-1.5 text-chalk backdrop-blur-md">
                {it.swatch ? (
                  <span className="relative size-6 shrink-0 overflow-hidden rounded-md ring-1 ring-chalk/40">
                    <Photo name={it.swatch} alt="" sizes="48px" />
                  </span>
                ) : (
                  <span className="grid h-6 shrink-0 place-items-center rounded-md bg-chalk px-1.5 font-mono text-[9px] leading-none font-semibold tracking-[0.12em] text-graphite uppercase">
                    {it.tag}
                  </span>
                )}
                <span className="truncate font-serif text-sm leading-tight">
                  {it.name}
                </span>
              </span>
              {/* Thin light edge along the top, like the lip of a glass panel */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-chalk/45"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
