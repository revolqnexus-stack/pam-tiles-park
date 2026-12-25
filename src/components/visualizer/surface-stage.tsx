"use client";

/* eslint-disable @next/next/no-img-element -- uploaded photos are local object URLs */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { isConvex, type Point, type Quad } from "@/lib/visualizer/perspective";
import { layoutFor, renderTiles, type Mip, type TileSpec } from "@/lib/visualizer/render";
import type { Calibration } from "@/lib/visualizer/rooms";

const CORNER_LABELS = ["Far left corner", "Far right corner", "Near right corner", "Near left corner"];
const MAX_RENDER_W = 1400;
const EXPORT_W = 1600;

export type ExportFn = (caption: string) => Promise<Blob | null>;

type Props = {
  photo: string;
  photoAlt: string;
  aspect: number;
  calibration: Calibration;
  onMaskChange?: (mask: Quad) => void;
  editing?: boolean;
  texture: string | null;
  tile: TileSpec | null;
  /** Real width of the marked area's near edge, in metres */
  nearWidthM: number;
  grout: boolean;
  showOriginal?: boolean;
  label?: string;
  /** Receives a function that renders a shareable JPEG of the current view */
  exportRef?: RefObject<ExportFn | null>;
  /** Index of the next corner to place by tapping (0 to 3), or null */
  placing?: number | null;
  onPlace?: (point: Point) => void;
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Texture mip chain, rotated to match the tile's orientation (as the offline renderer does). */
function buildMips(img: HTMLImageElement, tile: TileSpec): Mip[] {
  const lay = layoutFor(tile);
  const texWide = img.naturalWidth >= img.naturalHeight;
  const tileWide = lay.a >= lay.b;
  const ratio = Math.max(img.naturalWidth, img.naturalHeight) / Math.min(img.naturalWidth, img.naturalHeight);
  const rotate = !lay.pattern && texWide !== tileWide && ratio > 1.15;
  const scale = Math.min(1, 640 / Math.max(img.naturalWidth, img.naturalHeight));
  let w = Math.round((rotate ? img.naturalHeight : img.naturalWidth) * scale);
  let h = Math.round((rotate ? img.naturalWidth : img.naturalHeight) * scale);
  let canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  let ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  if (rotate) {
    ctx.translate(w, 0);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(img, 0, 0, h, w);
  } else {
    ctx.drawImage(img, 0, 0, w, h);
  }
  // Flatten the light falloff baked into the texture photo, so repeats and
  // neighbouring tiles do not show bright and dark patches
  const data = ctx.getImageData(0, 0, w, h);
  const blur = document.createElement("canvas");
  blur.width = 6;
  blur.height = 6;
  const blurCtx = blur.getContext("2d")!;
  blurCtx.imageSmoothingQuality = "high";
  blurCtx.drawImage(canvas, 0, 0, 6, 6);
  const wide = document.createElement("canvas");
  wide.width = w;
  wide.height = h;
  const wideCtx = wide.getContext("2d", { willReadFrequently: true })!;
  wideCtx.imageSmoothingQuality = "high";
  wideCtx.drawImage(blur, 0, 0, w, h);
  const low = wideCtx.getImageData(0, 0, w, h).data;
  const px = data.data;
  let mean = 0;
  for (let i = 0; i < low.length; i += 4) mean += 0.299 * low[i] + 0.587 * low[i + 1] + 0.114 * low[i + 2];
  mean /= low.length / 4;
  for (let i = 0; i < px.length; i += 4) {
    const l = Math.max(8, 0.299 * low[i] + 0.587 * low[i + 1] + 0.114 * low[i + 2]);
    const k = mean / l;
    px[i] = px[i] * k;
    px[i + 1] = px[i + 1] * k;
    px[i + 2] = px[i + 2] * k;
  }
  ctx.putImageData(data, 0, 0);
  const mips: Mip[] = [{ w, h, data: px }];
  while (Math.min(w, h) > 32 && mips.length < 7) {
    const prev = canvas;
    w = Math.max(1, w >> 1);
    h = Math.max(1, h >> 1);
    canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(prev, 0, 0, w, h);
    mips.push({ w, h, data: ctx.getImageData(0, 0, w, h).data });
  }
  return mips;
}

/** Blurred luminance of the photo: shrink hard, then scale back up smoothly. */
function shadeMap(photo: HTMLImageElement, w: number, h: number) {
  const small = document.createElement("canvas");
  small.width = Math.max(2, Math.round(w / 28));
  small.height = Math.max(2, Math.round(h / 28));
  const sctx = small.getContext("2d")!;
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(photo, 0, 0, small.width, small.height);
  const big = document.createElement("canvas");
  big.width = w;
  big.height = h;
  const bctx = big.getContext("2d", { willReadFrequently: true })!;
  bctx.imageSmoothingQuality = "high";
  bctx.drawImage(small, 0, 0, w, h);
  const px = bctx.getImageData(0, 0, w, h).data;
  const out = new Uint8ClampedArray(w * h);
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
  return out;
}

function coverageMap(mask: Quad, w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  mask.forEach((p, i) => (i ? ctx.lineTo(p.x * w, p.y * h) : ctx.moveTo(p.x * w, p.y * h)));
  ctx.closePath();
  ctx.fill();
  const px = ctx.getImageData(0, 0, w, h).data;
  const out = new Uint8ClampedArray(w * h);
  for (let i = 0; i < out.length; i++) out[i] = px[i * 4 + 3];
  return out;
}

type Scene = { photo: HTMLImageElement; mips: Mip[]; tile: TileSpec };

/** Renders the tile layer at w × h into a canvas (transparent outside the mask). */
function renderLayer(scene: Scene, calibration: Calibration, nearWidthM: number, grout: boolean, w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(w, h);
  const mask = calibration.mask.map((p) => ({ x: p.x * w, y: p.y * h })) as Quad;
  renderTiles(
    {
      width: w,
      height: h,
      mask,
      perspective: calibration.perspective,
      depth: calibration.depth,
      nearWidthM,
      layout: layoutFor(scene.tile),
      glossy: scene.tile.glossy,
      grout,
      mips: scene.mips,
      shade: shadeMap(scene.photo, w, h),
      coverage: coverageMap(calibration.mask, w, h),
    },
    image.data,
  );
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export function SurfaceStage({
  photo,
  photoAlt,
  aspect,
  calibration,
  onMaskChange,
  editing = false,
  texture,
  tile,
  nearWidthM,
  grout,
  showOriginal = false,
  label,
  exportRef,
  placing = null,
  onPlace,
}: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [dragging, setDragging] = useState<number | null>(null);
  const [loadedPhoto, setLoadedPhoto] = useState<{ src: string; img: HTMLImageElement } | null>(null);
  const [mips, setMips] = useState<{ key: string; mips: Mip[] } | null>(null);
  const [renderedKey, setRenderedKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadImage(photo)
      .then((img) => !cancelled && setLoadedPhoto({ src: photo, img }))
      .catch(() => !cancelled && setFailedKey(photo));
    return () => {
      cancelled = true;
    };
  }, [photo]);

  const tileKey = tile ? `${texture}|${tile.lengthMm}|${tile.widthMm}|${tile.wood}|${tile.patternPieces ?? 0}` : "";
  useEffect(() => {
    if (!texture || !tile) return;
    let cancelled = false;
    loadImage(texture)
      .then((img) => !cancelled && setMips({ key: tileKey, mips: buildMips(img, tile) }))
      .catch(() => !cancelled && setFailedKey(tileKey));
    return () => {
      cancelled = true;
    };
    // tileKey captures every tile field that changes the mips
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tileKey]);

  const photoImg = loadedPhoto?.src === photo ? loadedPhoto.img : null;
  const sceneKey = `${photo}|${tileKey}`;
  const rendered = renderedKey === sceneKey;
  const failed = failedKey === photo || failedKey === tileKey;
  const valid = isConvex(calibration.mask);
  const ready = photoImg && tile && mips && mips.key === tileKey;

  // Draw: half resolution while a corner is being dragged, full otherwise
  useEffect(() => {
    if (!ready || !valid || size.w === 0) return;
    const raf = requestAnimationFrame(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const full = Math.min(MAX_RENDER_W, Math.round(size.w * dpr));
      const w = dragging !== null ? Math.round(full / 2) : full;
      const h = Math.round(w / aspect);
      const layer = renderLayer({ photo: photoImg, mips: mips.mips, tile }, calibration, nearWidthM, grout, w, h);
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")!.drawImage(layer, 0, 0);
      setRenderedKey(sceneKey);
    });
    return () => cancelAnimationFrame(raf);
  }, [ready, valid, size.w, dragging, aspect, photoImg, mips, tile, calibration, nearWidthM, grout, sceneKey]);

  // Shareable image: photo, tiles and a small caption band
  useEffect(() => {
    if (!exportRef) return;
    exportRef.current = async (caption: string) => {
      if (!photoImg || !tile || !mips || !valid) return null;
      const w = EXPORT_W;
      const h = Math.round(w / aspect);
      const band = Math.round(w * 0.05);
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h + band;
      const ctx = out.getContext("2d")!;
      ctx.drawImage(photoImg, 0, 0, w, h);
      ctx.drawImage(renderLayer({ photo: photoImg, mips: mips.mips, tile }, calibration, nearWidthM, grout, w, h), 0, 0);
      ctx.fillStyle = "#252522";
      ctx.fillRect(0, h, w, band);
      ctx.fillStyle = "#faf9f6";
      ctx.font = `500 ${Math.round(band * 0.36)}px Inter, system-ui, sans-serif`;
      ctx.textBaseline = "middle";
      ctx.fillText(caption, Math.round(band * 0.5), h + band / 2);
      return new Promise((resolve) => out.toBlob(resolve, "image/jpeg", 0.88));
    };
    return () => {
      exportRef.current = null;
    };
  }, [exportRef, photoImg, tile, mips, valid, aspect, calibration, nearWidthM, grout]);

  const move = (index: number, point: Point) => {
    if (!onMaskChange) return;
    const next = calibration.mask.map((p, i) => (i === index ? point : p)) as Quad;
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
    const p = calibration.mask[index];
    move(index, { x: Math.min(1, Math.max(0, p.x + d[0])), y: Math.min(1, Math.max(0, p.y + d[1])) });
  };

  const mask = calibration.mask;

  return (
    <figure className="mx-auto flex w-full flex-col gap-4" style={{ maxWidth: `calc(75svh * ${aspect})` }}>
      <div ref={boxRef} className="relative w-full touch-pan-y overflow-hidden bg-stone select-none" style={{ aspectRatio: String(aspect) }}>
        <img src={photo} alt={photoAlt} className="absolute inset-0 h-full w-full object-cover" draggable={false} />

        <canvas
          ref={canvasRef}
          aria-hidden
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ease-soft ${
            showOriginal || !rendered || !valid || placing !== null ? "opacity-0" : "opacity-100"
          }`}
        />

        {/* Laying the surface: a skeleton shimmer over the floor until the first render */}
        {!rendered && !failed && valid && placing === null && (
          <div aria-hidden className="absolute inset-0 animate-pulse bg-chalk/20" style={{ clipPath: `polygon(${mask.map((p) => `${p.x * 100}% ${p.y * 100}%`).join(", ")})` }} />
        )}
        {failed && (
          <p role="alert" className="absolute inset-x-3 top-3 bg-graphite/85 px-3 py-2 caption-4 text-chalk">
            This surface could not be loaded. Check your connection and choose it again.
          </p>
        )}

        {placing !== null && (
          <button
            type="button"
            onClick={(e) => {
              const rect = boxRef.current?.getBoundingClientRect();
              if (!rect || !onPlace) return;
              onPlace({
                x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
                y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
              });
            }}
            className="absolute inset-0 cursor-crosshair bg-graphite/25"
            aria-label={`Tap the ${CORNER_LABELS[placing].toLowerCase()} of the floor`}
          >
            <span className="glass-dark pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 caption-4 whitespace-nowrap text-chalk">
              {placing + 1} of 4 · Tap the {CORNER_LABELS[placing].toLowerCase()} of the floor
            </span>
            {mask.slice(0, placing).map((p, i) => (
              <span
                key={i}
                className="pointer-events-none absolute block size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-chalk bg-olive"
                style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
              />
            ))}
          </button>
        )}

        {editing && placing === null && (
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
                  className={`block size-5 rounded-full border-2 border-chalk shadow-[0_0_0_1px_rgba(37,37,34,0.5)] transition-transform duration-300 ease-soft ${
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
