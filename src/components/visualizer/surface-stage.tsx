"use client";

/* eslint-disable @next/next/no-img-element -- uploaded photos are local object URLs */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { isConvex, planeFromMask, quadToMatrix3d, type Point, type Quad } from "@/lib/visualizer/perspective";
import type { Calibration } from "@/lib/visualizer/rooms";

const PLANE_W = 1000;
const CORNER_LABELS = ["Far left corner", "Far right corner", "Near right corner", "Near left corner"];

type Props = {
  photo: string;
  photoAlt: string;
  aspect: number;
  calibration: Calibration;
  onMaskChange?: (mask: Quad) => void;
  editing?: boolean;
  texture: string | null;
  /** Tile width ÷ tile length, e.g. 0.5 for 1200 × 600 */
  tileRatio: number;
  /** Number of tiles across the plane's width */
  tilesAcross: number;
  grout: boolean;
  showOriginal?: boolean;
  label?: string;
};

export function SurfaceStage({
  photo,
  photoAlt,
  aspect,
  calibration,
  onMaskChange,
  editing = false,
  texture,
  tileRatio,
  tilesAcross,
  grout,
  showOriginal = false,
  label,
}: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [dragging, setDragging] = useState<number | null>(null);
  const [textureReady, setTextureReady] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Preload the texture so the surface fades in instead of popping
  useEffect(() => {
    if (!texture) return;
    let cancelled = false;
    const img = new window.Image();
    img.onload = () => !cancelled && setTextureReady(true);
    img.onerror = () => !cancelled && setTextureReady(true);
    img.src = texture;
    return () => {
      cancelled = true;
      setTextureReady(false);
    };
  }, [texture]);

  const mask = calibration.mask;
  const maskPx = mask.map((p) => ({ x: p.x * size.w, y: p.y * size.h })) as Quad;
  const planeH = PLANE_W * calibration.depth;
  const matrix = size.w > 0 ? quadToMatrix3d(planeFromMask(maskPx, calibration.perspective), PLANE_W, planeH) : null;
  const valid = isConvex(mask);
  const clip = `polygon(${mask.map((p) => `${(p.x * 100).toFixed(3)}% ${(p.y * 100).toFixed(3)}%`).join(", ")})`;

  const tileW = PLANE_W / Math.max(1, tilesAcross);
  const tileH = tileW * tileRatio;
  const groutColor = "rgba(37,37,34,0.38)";
  const layers = [
    ...(grout
      ? [
          `linear-gradient(to right, ${groutColor} 0 1.5px, transparent 1.5px)`,
          `linear-gradient(to bottom, ${groutColor} 0 1.5px, transparent 1.5px)`,
        ]
      : []),
    texture ? `url("${texture}")` : "none",
  ];
  const sizes = [...(grout ? [`${tileW}px ${tileH}px`, `${tileW}px ${tileH}px`] : []), `${tileW * 2}px ${tileH * 2}px`];

  const move = (index: number, point: Point) => {
    if (!onMaskChange) return;
    const next = mask.map((p, i) => (i === index ? point : p)) as Quad;
    onMaskChange(next);
  };

  const pointFromEvent = (e: PointerEvent): Point | null => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const onKey = (index: number) => (e: KeyboardEvent) => {
    const step = e.shiftKey ? 0.05 : 0.01;
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const d = delta[e.key];
    if (!d) return;
    e.preventDefault();
    const p = mask[index];
    move(index, { x: Math.min(1, Math.max(0, p.x + d[0])), y: Math.min(1, Math.max(0, p.y + d[1])) });
  };

  return (
    <figure className="mx-auto flex w-full flex-col gap-4" style={{ maxWidth: `calc(75svh * ${aspect})` }}>
      <div ref={boxRef} className="relative w-full touch-pan-y overflow-hidden bg-stone select-none" style={{ aspectRatio: String(aspect) }}>
        <img src={photo} alt={photoAlt} className="absolute inset-0 h-full w-full object-cover" draggable={false} />

        {matrix && valid && texture && (
          <div
            aria-hidden
            className={`absolute inset-0 transition-opacity duration-500 ease-soft ${showOriginal || !textureReady ? "opacity-0" : "opacity-100"}`}
            style={{ clipPath: clip }}
          >
            <div
              className="absolute top-0 left-0 origin-top-left"
              style={{
                width: PLANE_W,
                height: planeH,
                transform: matrix,
                backgroundImage: layers.join(", "),
                backgroundSize: sizes.join(", "),
                backgroundRepeat: "repeat",
                backfaceVisibility: "hidden",
              }}
            />
            {/* Keep the room's own light and shadow on top of the new surface */}
            <img
              src={photo}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-55 mix-blend-multiply"
              style={{ filter: "grayscale(1) brightness(1.55) contrast(1.15)" }}
              draggable={false}
            />
          </div>
        )}

        {editing && (
          <>
            <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polygon
                points={mask.map((p) => `${p.x * 100},${p.y * 100}`).join(" ")}
                fill="rgba(250,249,246,0.08)"
                stroke={valid ? "#faf9f6" : "#e0a27a"}
                strokeWidth={1.5}
                strokeDasharray="6 4"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {mask.map((p, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${CORNER_LABELS[i]}. Use arrow keys to move, hold Shift for larger steps.`}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDragging(i);
                }}
                onPointerMove={(e) => {
                  if (dragging !== i) return;
                  const pt = pointFromEvent(e);
                  if (pt) move(i, pt);
                }}
                onPointerUp={() => setDragging(null)}
                onPointerCancel={() => setDragging(null)}
                onKeyDown={onKey(i)}
                className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 touch-none place-items-center focus-visible:outline-chalk"
                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, cursor: dragging === i ? "grabbing" : "grab" }}
              >
                <span
                  className={`block size-5 border-2 border-chalk shadow-[0_0_0_1px_rgba(37,37,34,0.5)] transition-transform duration-300 ease-soft ${
                    dragging === i ? "scale-125 bg-olive" : "bg-graphite/70"
                  }`}
                />
              </button>
            ))}
          </>
        )}

        {!valid && (
          <p role="alert" className="absolute inset-x-3 top-3 bg-graphite/85 px-3 py-2 caption-4 text-chalk">
            The corners are crossed. Drag them back so the outline forms a simple four sided shape.
          </p>
        )}
      </div>
      {label && <figcaption className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{label}</figcaption>}
    </figure>
  );
}
