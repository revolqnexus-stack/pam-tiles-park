"use client";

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
import {
  defaultParams,
  TileRenderer,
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

const GROUTS: { name: string; rgb: [number, number, number] }[] = [
  { name: "Warm grey", rgb: [158, 154, 148] },
  { name: "White", rgb: [232, 230, 225] },
  { name: "Charcoal", rgb: [62, 61, 59] },
];

/**
 * Room visualiser, beta. One analysis per photo on the server; every tile
 * change after that is a WebGL redraw in the browser.
 */
export function RoomVisualiser() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<TileRenderer | null>(null);
  const abort = useRef<AbortController | null>(null);
  const [stage, setStage] = useState<Stage>({ kind: "idle" });
  const [analysis, setAnalysis] = useState<RoomAnalysis | null>(null);
  const [tile, setTile] = useState<VisualiserTile>(visualiserTiles[0]);
  const [params, setParams] = useState<TileParams>({
    ...defaultParams,
    gloss: glossFor(visualiserTiles[0].finish),
  });
  const [showMask, setShowMask] = useState(false);
  const [split, setSplit] = useState<number | null>(null);
  const [frameMs, setFrameMs] = useState<number | null>(null);

  const set = <K extends keyof TileParams>(k: K, v: TileParams[K]) =>
    setParams((p) => ({ ...p, [k]: v }));

  // Redraw on any change: one full screen pass
  useEffect(() => {
    const r = renderer.current;
    if (!r || stage.kind !== "ready" || !analysis) return;
    const t = performance.now();
    r.render(params, {
      showMask,
      splitPx: split === null ? undefined : split * analysis.width,
    });
    r.gl.finish();
    setFrameMs(Math.round((performance.now() - t) * 10) / 10);
  }, [params, showMask, split, stage, analysis]);

  // Load the chosen tile's texture
  useEffect(() => {
    let live = true;
    const img = new Image();
    img.decoding = "async";
    img.src = tile.texture;
    img
      .decode()
      .then(() => {
        if (!live || !renderer.current) return;
        renderer.current.setTile(img);
        setParams((p) => ({
          ...p,
          widthMm: tile.widthMm,
          heightMm: tile.heightMm,
          gloss: glossFor(tile.finish),
        }));
      })
      .catch(
        () =>
          live &&
          setStage({
            kind: "error",
            message: `The texture for ${tile.name} could not be loaded.`,
          }),
      );
    return () => {
      live = false;
    };
  }, [tile, analysis]);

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
      // Check before uploading so nobody waits for an analysis they cannot see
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
        step: "Finding the floor and the light in your room",
      });
      const a = await analyseRoom(blob, ctl.signal);
      if (!canvas.current) return;
      renderer.current ??= new TileRenderer(canvas.current);
      await renderer.current.setRoom(bitmap, a);
      bitmap.close();
      setAnalysis(a);
      setStage({ kind: "ready" });
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setStage({
        kind: "error",
        message:
          e instanceof EngineError || e instanceof Error
            ? e.message
            : "Something went wrong.",
      });
    }
  }, []);

  const download = async () => {
    const blob = await renderer.current?.toBlob();
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sri-sudhakar-${tile.id}.jpg`;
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

  const surface = analysis?.surfaces[0];
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="relative overflow-hidden rounded-2xl bg-stone/40">
          <canvas
            ref={canvas}
            aria-label={
              stage.kind === "ready" ? `Your room with ${tile.name}` : undefined
            }
            className={`block h-auto w-full ${stage.kind === "ready" ? "" : "hidden"}`}
          />
          {stage.kind !== "ready" && (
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
                    This takes about 5 to 15 seconds.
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

        {stage.kind === "ready" && analysis && surface && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              onClick={() => setShowMask((v) => !v)}
              aria-pressed={showMask}
            >
              {showMask ? "Hide detected floor" : "Show detected floor"}
            </Button>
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
        )}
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
        {analysis && analysis.warnings.length > 0 && (
          <ul className="mt-4 flex flex-col gap-1">
            {analysis.warnings.map((w) => (
              <li key={w} className="caption-5 text-ink-soft">
                {w}
              </li>
            ))}
          </ul>
        )}
      </div>

      <aside
        className="flex flex-col gap-6 lg:col-span-4"
        aria-label="Tile and layout"
      >
        <fieldset>
          <legend className="title-4">Tile</legend>
          <ul className="mt-3 flex flex-col gap-2">
            {visualiserTiles.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setTile(t)}
                  aria-pressed={t.id === tile.id}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors duration-300 ease-soft ${
                    t.id === tile.id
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

        <Range
          label="Tile size calibration"
          value={params.scale}
          min={0.5}
          max={2}
          step={0.01}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => set("scale", v)}
          help={analysis?.scaleNote}
        />
        <Range
          label="Rotation"
          value={params.rotationDeg}
          min={-45}
          max={45}
          step={0.5}
          format={(v) => `${v}°`}
          onChange={(v) => set("rotationDeg", v)}
        />
        <Range
          label="Joint width"
          value={params.jointMm}
          min={0}
          max={10}
          step={0.5}
          format={(v) => `${v} mm`}
          onChange={(v) => set("jointMm", v)}
        />
        <fieldset>
          <legend className="title-4">Grout colour</legend>
          <div className="mt-3 flex gap-2">
            {GROUTS.map((g) => (
              <button
                key={g.name}
                type="button"
                onClick={() => set("grout", g.rgb)}
                aria-pressed={params.grout.join() === g.rgb.join()}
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
          value={params.brightness}
          min={0.5}
          max={1.6}
          step={0.01}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => set("brightness", v)}
        />
        <Range
          label="Shine"
          value={params.gloss}
          min={0}
          max={1}
          step={0.01}
          format={(v) => `${Math.round(v * 100)}%`}
          onChange={(v) => set("gloss", v)}
        />

        {surface && (
          <p className="caption-5 text-ink-soft">
            Detection confidence {Math.round(surface.confidence * 100)}%.
            Analysis {analysis!.timings.total?.toFixed(1)} s
            {analysis!.cached ? " (cached)" : ""}. Redraw {frameMs ?? "–"} ms.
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
