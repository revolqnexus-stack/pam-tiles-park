"use client";

import { Camera } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { matchLabel } from "@/lib/search/rank.mjs";
import type { Match, SearchResponse } from "@/lib/search/search.worker";
import { quickWhatsappUrl } from "@/lib/whatsapp";

type State =
  | { kind: "idle" }
  | { kind: "loading"; label: string; pct: number | null }
  | { kind: "done"; results: Match[] }
  | { kind: "error"; message: string };

const KINDS = [
  { id: null, label: "Anything" },
  { id: "tile", label: "Tiles" },
  { id: "fitting", label: "Bathroom fittings" },
] as const;

/**
 * Scan and find: photograph a tile, basin, tap or WC anywhere and see the
 * closest products in the catalogue. Runs entirely in the browser.
 */
export function ScanAndFind() {
  const worker = useRef<Worker | null>(null);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [focus, setFocus] = useState<{ x: number; y: number } | null>(null);
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>(null);

  const getWorker = () => {
    if (!worker.current) {
      worker.current = new Worker(
        new URL("../../lib/search/search.worker.ts", import.meta.url),
        { type: "module" },
      );
      worker.current.onmessage = (e: MessageEvent<SearchResponse>) => {
        const m = e.data;
        if (m.type === "progress") {
          if (m.stage === "model") {
            const pct = m.total
              ? Math.round((100 * (m.loaded ?? 0)) / m.total)
              : null;
            setState((s) =>
              s.kind === "loading"
                ? {
                    kind: "loading",
                    label: "Loading the matcher (first time only, about 24 MB)",
                    pct,
                  }
                : s,
            );
          } else if (m.stage === "search")
            setState({
              kind: "loading",
              label: "Comparing with the catalogue",
              pct: null,
            });
        } else if (m.type === "results")
          setState({ kind: "done", results: m.results });
        else setState({ kind: "error", message: m.message });
      };
    }
    return worker.current;
  };

  useEffect(() => () => worker.current?.terminate(), []);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );

  const search = (
    blob: Blob,
    f: { x: number; y: number } | null,
    k: typeof kind,
  ) => {
    setState({ kind: "loading", label: "Getting ready", pct: null });
    getWorker().postMessage({ type: "search", photo: blob, focus: f, kind: k });
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setState({
        kind: "error",
        message:
          "Use a JPEG, PNG or WebP photo. iPhone HEIC photos can be shared as JPEG.",
      });
      return;
    }
    // Downscale on the device: the model only needs about 450 px
    try {
      const bmp = await createImageBitmap(file, {
        imageOrientation: "from-image",
      });
      const s = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
      const c = new OffscreenCanvas(
        Math.round(bmp.width * s),
        Math.round(bmp.height * s),
      );
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      const blob = await c.convertToBlob({ type: "image/jpeg", quality: 0.9 });
      setPhoto({ blob, url: URL.createObjectURL(blob) });
      setFocus(null);
      search(blob, null, kind);
    } catch {
      setState({
        kind: "error",
        message: "This file could not be read as a photo.",
      });
    }
  };

  const best = state.kind === "done" ? state.results[0] : null;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="relative overflow-hidden rounded-2xl bg-stone/40">
          {photo ? (
            <button
              type="button"
              aria-label="Tap the item you want to match"
              className="relative block w-full cursor-crosshair"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const f = {
                  x: (e.clientX - r.left) / r.width,
                  y: (e.clientY - r.top) / r.height,
                };
                setFocus(f);
                search(photo.blob, f, kind);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt="Your photo"
                className="block h-auto w-full"
              />
              {focus && (
                <span
                  aria-hidden
                  className="absolute size-[45%] -translate-1/2 rounded-xl border-2 border-chalk shadow-[0_0_0_9999px_rgb(0_0_0/0.35)]"
                  style={{
                    left: `${focus.x * 100}%`,
                    top: `${focus.y * 100}%`,
                    aspectRatio: "1",
                  }}
                />
              )}
            </button>
          ) : (
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-3 p-8 text-center">
              <Camera
                aria-hidden
                className="size-8 text-taupe"
                strokeWidth={1.25}
              />
              <span className="title-2">Photograph a tile or fitting</span>
              <span className="body-6 max-w-xs text-ink-soft">
                At a friend&apos;s home, in a hotel, from a magazine. Fill the
                frame with it and keep it in good light.
              </span>
              <span className="mt-2 rounded-full bg-graphite px-5 py-2.5 button-sm uppercase tracking-[0.14em] text-chalk">
                Take or choose a photo
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="sr-only"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
          )}
        </div>
        {photo && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="caption-5 text-ink-soft">
              Tap the item in the photo to match just that part.
            </p>
            <label className="ml-auto inline-flex min-h-11 cursor-pointer items-center caption-4 underline-offset-4 hover:underline">
              New photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="sr-only"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
          </div>
        )}
        <fieldset className="mt-6">
          <legend className="title-4">Look in</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button
                key={k.label}
                type="button"
                aria-pressed={kind === k.id}
                onClick={() => {
                  setKind(k.id);
                  if (photo) search(photo.blob, focus, k.id);
                }}
                className="inline-flex min-h-11 items-center rounded-full border border-line px-4 caption-4 transition-colors duration-300 ease-soft hover:border-taupe aria-pressed:border-graphite aria-pressed:bg-graphite aria-pressed:text-chalk"
              >
                {k.label}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="caption-5 mt-6 text-ink-soft">
          Your photo stays on your phone: matching runs in your browser. Results
          are suggestions by look; the showroom will confirm the exact product,
          size and finish.
        </p>
      </div>

      <div className="lg:col-span-7" aria-live="polite">
        {state.kind === "idle" && (
          <div className="grid h-full min-h-60 place-items-center rounded-2xl border border-dashed border-line p-8 text-center">
            <p className="body-6 max-w-sm text-ink-soft">
              Matches from our tiles and the sanitaryware catalogue appear here.
            </p>
          </div>
        )}
        {state.kind === "loading" && (
          <div role="status">
            <p className="title-3">{state.label}</p>
            <div className="mt-3 h-1 w-full max-w-sm overflow-hidden rounded-full bg-stone/50">
              {state.pct === null ? (
                <span className="block h-full w-1/3 animate-[slide_1.4s_var(--ease-soft)_infinite] bg-bronze" />
              ) : (
                <span
                  className="block h-full bg-bronze transition-[width] duration-300 ease-soft"
                  style={{ width: `${state.pct}%` }}
                />
              )}
            </div>
            <ul
              aria-hidden
              className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, i) => (
                <li
                  key={i}
                  className="aspect-square animate-pulse rounded-xl bg-stone/40"
                />
              ))}
            </ul>
          </div>
        )}
        {state.kind === "error" && (
          <div role="alert" className="border border-line bg-chalk p-4">
            <p className="body-5">{state.message}</p>
            {photo && (
              <Button
                variant="outline"
                className="mt-3"
                onClick={() => search(photo.blob, focus, kind)}
              >
                Try again
              </Button>
            )}
          </div>
        )}
        {state.kind === "done" && best && (
          <>
            <p className="title-3">
              {best.score >= 0.6
                ? "Closest matches"
                : "Nothing very close. These look the most alike."}
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {state.results.slice(0, 9).map((r) => (
                <li key={r.id}>
                  <Link href={r.href} className="group block">
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-chalk ring-1 ring-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.image}
                        alt=""
                        loading="lazy"
                        className={`size-full transition-transform duration-500 ease-soft group-hover:scale-[1.03] ${r.kind === "fitting" ? "object-contain p-3" : "object-cover"}`}
                      />
                      <span className="absolute top-2 left-2 rounded-full bg-graphite/80 px-2 py-1 caption-5 text-chalk">
                        {matchLabel(r.score)}
                      </span>
                    </div>
                    <p className="body-5 mt-2 line-clamp-2">{r.name}</p>
                    <p className="caption-5 text-ink-soft">
                      {r.kind === "fitting"
                        ? `Jaquar${r.code ? ` · ${r.code}` : ""}`
                        : r.sample
                          ? "Sample listing"
                          : "Tile"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="caption-5 mt-6 text-ink-soft">
              Not quite it?{" "}
              <a
                href={quickWhatsappUrl(
                  "Hello. I am looking for a tile or fitting like one in a photo I have. Can I send it?",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="link-line"
              >
                Send the photo to the showroom on WhatsApp
              </a>
              .
            </p>
          </>
        )}
      </div>
    </div>
  );
}
