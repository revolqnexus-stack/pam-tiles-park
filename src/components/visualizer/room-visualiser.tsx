"use client";

import { Brush, Eraser, Hand, Redo2, RotateCcw, Undo2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  analyseRoom,
  EngineError,
  engineAvailable,
  preparePhoto,
} from "@/lib/visualizer/engine/client";
import type { RoomAnalysis } from "@/lib/visualizer/engine/contract";
import { MaskEditor } from "@/lib/visualizer/engine/mask-editor";
import {
  decodeDataUrl,
  defaultParams,
  TileRenderer,
  type SurfaceLayer,
  type TileParams,
} from "@/lib/visualizer/engine/renderer";
import {
  glossFor,
  visualiserTiles,
  type VisualiserTile,
} from "@/lib/visualizer/engine/tiles";
import { quickWhatsappUrl } from "@/lib/whatsapp";

type Stage =
  | { kind: "idle" }
  | { kind: "working"; step: string }
  | { kind: "ready" }
  | { kind: "error"; message: string };
type Tool = "view" | "brush" | "erase";
type Layer = { tile: VisualiserTile | null; params: TileParams };

const GROUTS: { name: string; rgb: [number, number, number] }[] = [
  { name: "Warm grey", rgb: [158, 154, 148] },
  { name: "White", rgb: [232, 230, 225] },
  { name: "Charcoal", rgb: [62, 61, 59] },
];

const surfaceName = (a: RoomAnalysis, i: number) => {
  const s = a.surfaces[i];
  if (s.kind === "floor") return "Floor";
  const n = a.surfaces.slice(0, i + 1).filter((x) => x.kind === "wall").length;
  return `Wall ${n}`;
};

/**
 * Room visualiser, beta. The photo is analysed once on the server; every tile
 * change, mask correction and comparison after that runs in the browser.
 */
export function RoomVisualiser() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<TileRenderer | null>(null);
  const editor = useRef<MaskEditor | null>(null);
  const original = useRef<ImageBitmap[]>([]);
  const rug = useRef<ImageBitmap | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [stage, setStage] = useState<Stage>({ kind: "idle" });
  const [analysis, setAnalysis] = useState<RoomAnalysis | null>(null);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [active, setActive] = useState(0);
  const [tool, setTool] = useState<Tool>("view");
  const [radius, setRadius] = useState(24);
  const [split, setSplit] = useState<number | null>(null);
  const [rugTiled, setRugTiled] = useState(false);
  const [history, setHistory] = useState({ undo: false, redo: false });
  const [hasRug, setHasRug] = useState(false);
  const syncHistory = () =>
    setHistory({
      undo: !!editor.current?.canUndo,
      redo: !!editor.current?.canRedo,
    });
  const painting = useRef(false);

  const layer = layers[active];
  const setParam = <K extends keyof TileParams>(k: K, v: TileParams[K]) =>
    setLayers((ls) =>
      ls.map((l, i) =>
        i === active ? { ...l, params: { ...l.params, [k]: v } } : l,
      ),
    );

  const draw = useCallback(() => {
    const r = renderer.current;
    if (!r || !analysis) return;
    const ls: SurfaceLayer[] = layers.map((l, i) => ({
      tileKey: l.tile?.id ?? null,
      params: l.params,
      // Show the surface being edited, or every untiled surface while editing
      tint: tool !== "view" ? i === active : false,
    }));
    r.render(ls, {
      splitPx: split === null ? undefined : split * analysis.width,
    });
  }, [layers, tool, active, split, analysis]);

  useEffect(() => {
    if (stage.kind === "ready") draw();
  }, [draw, stage]);

  // Upload any tile texture a layer needs
  useEffect(() => {
    const r = renderer.current;
    if (!r) return;
    for (const l of layers) {
      const t = l.tile;
      if (!t || r.hasTile(t.id)) continue;
      const img = new Image();
      img.src = t.texture;
      img
        .decode()
        .then(() => {
          r.setTile(t.id, img);
          draw();
        })
        .catch(() =>
          setStage({
            kind: "error",
            message: `The texture for ${t.name} could not be loaded.`,
          }),
        );
    }
  }, [layers, draw]);

  useEffect(
    () => () => {
      abort.current?.abort();
      renderer.current?.dispose();
    },
    [],
  );

  const onFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    try {
      // A throwaway canvas: calling getContext on the real one would fix its
      // context attributes before TileRenderer can set them
      if (!document.createElement("canvas").getContext("webgl2")) {
        throw new EngineError(
          "This browser cannot show the preview (WebGL 2 is off or unsupported). Try Chrome, Safari or Firefox on a recent device.",
        );
      }
      setStage({ kind: "working", step: "Preparing your photo" });
      const { blob, bitmap } = await preparePhoto(file);
      setStage({
        kind: "working",
        step: "Finding the floor, walls and furniture in your room",
      });
      const a = await analyseRoom(blob, ctl.signal);
      if (!canvas.current) return;
      renderer.current ??= new TileRenderer(canvas.current);
      await renderer.current.setRoom(bitmap, a);
      bitmap.close();
      original.current = await Promise.all(
        a.surfaces.map((s) => decodeDataUrl(s.mask)),
      );
      rug.current = a.rug ? await decodeDataUrl(a.rug) : null;
      setHasRug(!!rug.current);
      setHistory({ undo: false, redo: false });
      editor.current = new MaskEditor(original.current, a.width, a.height);
      const first = visualiserTiles[0];
      setLayers(
        a.surfaces.map((s) => ({
          // Start with the floor tiled so the result shows at once
          tile: s.kind === "floor" ? first : null,
          params: {
            ...defaultParams,
            widthMm: first.widthMm,
            heightMm: first.heightMm,
            gloss: s.kind === "floor" ? glossFor(first.finish) : 0.1,
          },
        })),
      );
      setActive(0);
      setTool("view");
      setRugTiled(false);
      setSplit(null);
      setAnalysis(a);
      setStage({ kind: "ready" });
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setStage({
        kind: "error",
        message: e instanceof Error ? e.message : "Something went wrong.",
      });
    }
  }, []);

  // Brush and eraser: pointer position in image pixels
  const toImage = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * analysis!.width,
      y: ((e.clientY - r.top) / r.height) * analysis!.height,
      k: analysis!.width / r.width,
    };
  };
  const pushMask = (i: number) => {
    const ed = editor.current;
    if (!ed) return;
    renderer.current?.setMask(i, ed.canvases[i]);
    draw();
  };
  const onDown = (e: React.PointerEvent) => {
    if (tool === "view" || !editor.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    painting.current = true;
    const p = toImage(e);
    editor.current.begin(active, p.x, p.y, radius * p.k, tool === "brush");
    pushMask(active);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!painting.current || !editor.current) return;
    const p = toImage(e);
    editor.current.move(active, p.x, p.y, radius * p.k, tool === "brush");
    pushMask(active);
  };
  const onUp = () => {
    if (!painting.current) return;
    painting.current = false;
    editor.current?.end();
    syncHistory();
  };

  const undo = () => {
    const i = editor.current?.undo();
    if (i != null) pushMask(i);
    syncHistory();
  };
  const redo = () => {
    const i = editor.current?.redo();
    if (i != null) pushMask(i);
    syncHistory();
  };
  const reset = () => {
    if (!analysis) return;
    editor.current = new MaskEditor(
      original.current,
      analysis.width,
      analysis.height,
    );
    original.current.forEach((_, i) => pushMask(i));
    setRugTiled(false);
    syncHistory();
  };
  const tileRug = () => {
    const floor = analysis?.surfaces.findIndex((s) => s.kind === "floor") ?? -1;
    if (floor < 0 || !rug.current || !editor.current) return;
    editor.current.addMask(floor, rug.current);
    pushMask(floor);
    setRugTiled(true);
    syncHistory();
  };

  const download = async () => {
    const blob = await renderer.current?.toBlob();
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pam-tiles-park-visualiser.jpg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  if (!engineAvailable) {
    return (
      <div className="border border-line bg-chalk p-6">
        <p className="title-3">
          Automatic detection is not connected on this site yet.
        </p>
        <p className="body-6 mt-2 text-ink-soft">
          You can still outline your floor by hand in My Space.
        </p>
        <ButtonLink href="/my-space" variant="outline" className="mt-4">
          Open My Space
        </ButtonLink>
      </div>
    );
  }

  const ready = stage.kind === "ready" && analysis;
  const used = layers.filter((l) => l.tile).map((l) => l.tile!.name);
  const toolBtn = (t: Tool, label: string, Icon: typeof Brush) => (
    <button
      type="button"
      onClick={() => setTool(t)}
      aria-pressed={tool === t}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 caption-4 transition-colors duration-300 ease-soft hover:border-taupe aria-pressed:border-graphite aria-pressed:bg-graphite aria-pressed:text-chalk"
    >
      <Icon aria-hidden className="size-4" strokeWidth={1.5} />
      {label}
    </button>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="relative overflow-hidden rounded-2xl bg-stone/40">
          <canvas
            ref={canvas}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            aria-label={
              ready
                ? `Your room. ${used.length ? `Tiles: ${used.join(", ")}.` : "No tiles applied."}`
                : undefined
            }
            className={`block h-auto w-full ${ready ? "" : "hidden"} ${tool === "view" ? "" : "cursor-crosshair touch-none"}`}
          />
          {!ready && (
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-3 p-8 text-center">
              {stage.kind === "working" ? (
                <>
                  <span
                    aria-hidden
                    className="h-1 w-40 overflow-hidden rounded-full bg-chalk"
                  >
                    <span className="block h-full w-1/3 animate-[slide_1.4s_var(--ease-soft)_infinite] bg-bronze" />
                  </span>
                  <span className="title-3" role="status">
                    {stage.step}
                  </span>
                  <span className="caption-5 text-ink-soft">
                    This takes about 5 to 20 seconds.
                  </span>
                </>
              ) : (
                <>
                  <span className="title-2">Upload a photo of your room</span>
                  <span className="body-6 max-w-sm text-ink-soft">
                    Stand in a corner, hold the phone at chest height and
                    include as much floor as you can.
                  </span>
                  <span className="mt-2 rounded-full bg-graphite px-5 py-2.5 button-sm uppercase tracking-[0.14em] text-chalk">
                    Choose photo
                  </span>
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
          )}
        </div>

        {stage.kind === "error" && (
          <div role="alert" className="mt-4 border border-line bg-chalk p-4">
            <p className="body-5">{stage.message}</p>
            <p className="caption-5 mt-1 text-ink-soft">
              You can try another photo, or{" "}
              <Link href="/my-space" className="link-line">
                outline the floor by hand in My Space
              </Link>
              .
            </p>
          </div>
        )}

        {ready && (
          <>
            <div
              className="mt-4 flex flex-wrap items-center gap-2"
              role="toolbar"
              aria-label="Correct the surface"
            >
              {toolBtn("view", "View", Hand)}
              {toolBtn("brush", "Add area", Brush)}
              {toolBtn("erase", "Remove area", Eraser)}
              <button
                type="button"
                onClick={undo}
                disabled={!history.undo}
                aria-label="Undo"
                className="grid size-11 place-items-center rounded-full border border-line disabled:opacity-40"
              >
                <Undo2 aria-hidden className="size-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!history.redo}
                aria-label="Redo"
                className="grid size-11 place-items-center rounded-full border border-line disabled:opacity-40"
              >
                <Redo2 aria-hidden className="size-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset outlines"
                className="grid size-11 place-items-center rounded-full border border-line"
              >
                <RotateCcw aria-hidden className="size-4" strokeWidth={1.5} />
              </button>
              {tool !== "view" && (
                <label className="ml-2 inline-flex items-center gap-2 caption-4">
                  Size
                  <input
                    type="range"
                    min={6}
                    max={80}
                    value={radius}
                    onChange={(e) => setRadius(+e.target.value)}
                    className="w-28 accent-bronze"
                  />
                </label>
              )}
            </div>
            {tool !== "view" && (
              <p className="caption-5 mt-2 text-ink-soft">
                Painting {surfaceName(analysis, active).toLowerCase()}. The
                bronze wash shows where tiles go:{" "}
                {tool === "brush"
                  ? "paint to add floor the AI missed"
                  : "paint over furniture or edges to keep them as they are"}
                .
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button
                variant="outline"
                onClick={() => setSplit((s) => (s === null ? 0.5 : null))}
                aria-pressed={split !== null}
              >
                {split === null ? "Before and after" : "Hide comparison"}
              </Button>
              <Button variant="outline" onClick={download}>
                Download
              </Button>
              {used.length > 0 && (
                <ButtonLink
                  href={quickWhatsappUrl(
                    `Hello. I tried ${[...new Set(used)].join(" and ")} in a photo of my room. Can you tell me the price and availability?`,
                  )}
                  variant="solid"
                >
                  Ask about these tiles
                </ButtonLink>
              )}
              <label className="ml-auto inline-flex min-h-11 cursor-pointer items-center caption-4 underline-offset-4 hover:underline">
                New photo
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => onFile(e.target.files?.[0])}
                />
              </label>
            </div>
            {split !== null && (
              <label className="mt-3 block">
                <span className="caption-4">Comparison position</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={split}
                  onChange={(e) => setSplit(+e.target.value)}
                  className="w-full accent-bronze"
                />
              </label>
            )}
            {analysis.warnings.length > 0 && (
              <ul className="mt-4 flex flex-col gap-1">
                {analysis.warnings.map((w) => (
                  <li key={w} className="caption-5 text-ink-soft">
                    {w}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <aside
        className="flex flex-col gap-6 lg:col-span-4"
        aria-label="Surfaces and tiles"
      >
        {ready && (
          <fieldset>
            <legend className="title-4">Surface</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {analysis.surfaces.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={i === active}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 caption-4 transition-colors duration-300 ease-soft hover:border-taupe aria-pressed:border-graphite aria-pressed:bg-graphite aria-pressed:text-chalk"
                >
                  {surfaceName(analysis, i)}
                  {layers[i]?.tile && (
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full bg-bronze"
                    />
                  )}
                </button>
              ))}
            </div>
            {analysis.surfaces[active]?.kind === "floor" && hasRug && (
              <Button
                variant="outline"
                className="mt-3"
                onClick={tileRug}
                disabled={rugTiled}
              >
                {rugTiled ? "Rug area included" : "Tile under the rug too"}
              </Button>
            )}
          </fieldset>
        )}

        <fieldset>
          <legend className="title-4">Tile</legend>
          <ul className="mt-3 flex flex-col gap-2">
            {ready && (
              <li>
                <button
                  type="button"
                  onClick={() =>
                    setLayers((ls) =>
                      ls.map((l, i) =>
                        i === active ? { ...l, tile: null } : l,
                      ),
                    )
                  }
                  aria-pressed={!layer?.tile}
                  className={`w-full rounded-xl border p-3 text-left body-5 transition-colors duration-300 ease-soft ${!layer?.tile ? "border-graphite bg-chalk" : "border-line hover:border-taupe"}`}
                >
                  Keep the existing surface
                </button>
              </li>
            )}
            {visualiserTiles.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() =>
                    setLayers((ls) =>
                      ls.map((l, i) =>
                        i === active
                          ? {
                              tile: t,
                              params: {
                                ...l.params,
                                widthMm: t.widthMm,
                                heightMm: t.heightMm,
                                gloss:
                                  analysis?.surfaces[i].kind === "floor"
                                    ? glossFor(t.finish)
                                    : 0.1,
                              },
                            }
                          : l,
                      ),
                    )
                  }
                  aria-pressed={layer?.tile?.id === t.id}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors duration-300 ease-soft disabled:opacity-60 ${
                    layer?.tile?.id === t.id
                      ? "border-graphite bg-chalk"
                      : "border-line hover:border-taupe"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.texture}
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 rounded-lg object-cover"
                  />
                  <span>
                    <span className="body-5 block">{t.name}</span>
                    <span className="caption-5 block text-ink-soft">
                      {t.note}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="caption-5 mt-3 text-ink-soft">
            Showroom tiles are added here as each one is scanned straight on at
            its real size.{" "}
            <a
              href={quickWhatsappUrl(
                "Hello. I would like to see a tile in my room photo.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="link-line"
            >
              Ask about a tile
            </a>
          </p>
        </fieldset>

        {ready && layer?.tile && (
          <>
            <Range
              label="Tile size calibration"
              value={layer.params.scale}
              min={0.5}
              max={2}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => setParam("scale", v)}
              help={analysis.scaleNote}
            />
            <Range
              label="Rotation"
              value={layer.params.rotationDeg}
              min={-45}
              max={45}
              step={0.5}
              format={(v) => `${v}°`}
              onChange={(v) => setParam("rotationDeg", v)}
            />
            <Range
              label="Joint width"
              value={layer.params.jointMm}
              min={0}
              max={10}
              step={0.5}
              format={(v) => `${v} mm`}
              onChange={(v) => setParam("jointMm", v)}
            />
            <fieldset>
              <legend className="title-4">Grout colour</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {GROUTS.map((g) => (
                  <button
                    key={g.name}
                    type="button"
                    onClick={() => setParam("grout", g.rgb)}
                    aria-pressed={layer.params.grout.join() === g.rgb.join()}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-3 caption-4 aria-pressed:border-graphite"
                  >
                    <span
                      aria-hidden
                      className="size-4 rounded-full ring-1 ring-line"
                      style={{ background: `rgb(${g.rgb.join(",")})` }}
                    />
                    {g.name}
                  </button>
                ))}
              </div>
            </fieldset>
            <Range
              label="Brightness"
              value={layer.params.brightness}
              min={0.4}
              max={1.6}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => setParam("brightness", v)}
            />
            <Range
              label="Shine"
              value={layer.params.gloss}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${Math.round(v * 100)}%`}
              onChange={(v) => setParam("gloss", v)}
            />
          </>
        )}

        {ready && (
          <p className="caption-5 text-ink-soft">
            {surfaceName(analysis, active)} confidence{" "}
            {Math.round(analysis.surfaces[active].confidence * 100)}%. Analysis{" "}
            {analysis.timings.total?.toFixed(1)} s
            {analysis.cached ? " (cached)" : ""}.
          </p>
        )}
      </aside>
    </div>
  );
}

function Range({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  help,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
  help?: string;
}) {
  return (
    <label className="block">
      <span className="flex justify-between">
        <span className="title-4">{label}</span>
        <span className="caption-4 tabular-nums text-ink-soft">
          {format(value)}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="mt-2 w-full accent-bronze"
      />
      {help && (
        <span className="caption-5 mt-1 block text-ink-soft">{help}</span>
      )}
    </label>
  );
}
