/// <reference lib="webworker" />
// Scan and find worker: loads DINOv2 small once (cached by the browser),
// embeds the visitor's photo and ranks the catalogue. The photo never leaves
// the device.
import {
  AutoModel,
  AutoProcessor,
  env,
  RawImage,
  type PreTrainedModel,
  type Processor,
} from "@huggingface/transformers";
import { embedCrops, MODEL_DTYPE, MODEL_ID } from "./embed-core.mjs";
import { decodeIndex, rank } from "./rank.mjs";

export type Match = {
  id: string;
  score: number;
  name: string;
  href: string;
  image?: string;
  code?: string;
  kind: "tile" | "fitting";
  sample: boolean;
};
export type SearchRequest = {
  type: "search";
  photo: Blob;
  focus?: { x: number; y: number } | null;
  kind?: "tile" | "fitting" | null;
};
export type SearchResponse =
  | {
      type: "progress";
      stage: "model" | "index" | "search";
      loaded?: number;
      total?: number;
    }
  | { type: "results"; results: Match[] }
  | { type: "error"; message: string };

env.allowLocalModels = false;

let ready: Promise<{
  processor: Processor;
  model: PreTrainedModel;
  index: ReturnType<typeof decodeIndex>;
}> | null = null;
const post = (m: SearchResponse) => (self as unknown as Worker).postMessage(m);

function load() {
  ready ??= (async () => {
    const files = new Map<string, { loaded: number; total: number }>();
    const progress = (p: {
      status: string;
      file?: string;
      loaded?: number;
      total?: number;
    }) => {
      if (p.status !== "progress" || !p.file) return;
      files.set(p.file, { loaded: p.loaded ?? 0, total: p.total ?? 0 });
      let loaded = 0,
        total = 0;
      for (const f of files.values()) {
        loaded += f.loaded;
        total += f.total;
      }
      post({ type: "progress", stage: "model", loaded, total });
    };
    const [processor, model, raw] = await Promise.all([
      AutoProcessor.from_pretrained(MODEL_ID, { progress_callback: progress }),
      AutoModel.from_pretrained(MODEL_ID, {
        dtype: MODEL_DTYPE,
        progress_callback: progress,
      }),
      fetch("/search/index.json").then((r) => {
        if (!r.ok) throw new Error("index");
        return r.json();
      }),
    ]);
    return { processor, model, index: decodeIndex(raw) };
  })();
  ready.catch(() => {
    ready = null; // allow a retry after a network error
  });
  return ready;
}

self.onmessage = async (e: MessageEvent<SearchRequest | { type: "warm" }>) => {
  try {
    const { processor, model, index } = await load();
    if (e.data.type === "warm") return;
    post({ type: "progress", stage: "search" });
    const { photo, focus, kind } = e.data;
    const image = await RawImage.fromBlob(photo);
    const vectors = await embedCrops(processor, model, image, { crops: true });
    if (focus) {
      // The visitor tapped the item: search a square around that spot too,
      // and let it count most by searching it alone first
      const side = Math.round(Math.min(image.width, image.height) * 0.45);
      const x0 = Math.max(
        0,
        Math.min(
          image.width - side,
          Math.round(focus.x * image.width - side / 2),
        ),
      );
      const y0 = Math.max(
        0,
        Math.min(
          image.height - side,
          Math.round(focus.y * image.height - side / 2),
        ),
      );
      const [v] = await embedCrops(
        processor,
        model,
        await image.crop([x0, y0, x0 + side - 1, y0 + side - 1]),
        { crops: false },
      );
      const byFocus = rank(index, [v], { kind: kind ?? undefined });
      post({
        type: "results",
        results: byFocus
          .slice(0, 12)
          .map((r) => ({
            id: r.item.id,
            score: r.score,
            name: r.item.name,
            href: r.item.href,
            image: r.item.image,
            code: r.item.code,
            kind: r.item.kind,
            sample: r.item.sample,
          })),
      });
      return;
    }
    const ranked = rank(index, vectors, { kind: kind ?? undefined });
    post({
      type: "results",
      results: ranked
        .slice(0, 12)
        .map((r) => ({
          id: r.item.id,
          score: r.score,
          name: r.item.name,
          href: r.item.href,
          image: r.item.image,
          code: r.item.code,
          kind: r.item.kind,
          sample: r.item.sample,
        })),
    });
  } catch (err) {
    console.error(err);
    post({
      type: "error",
      message:
        "The matcher could not load. Check your connection and try again.",
    });
  }
};
