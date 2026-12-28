// Build the visual search index for "Scan and find".
//
//   node scripts/build-visual-index.mjs
//
// Embeds every catalogue image (tiles and Jaquar fittings) with DINOv2 small
// (Apache 2.0) through transformers.js, the SAME model, weights and
// preprocessing the browser uses for the visitor's photo, so their vectors
// are directly comparable. Output: public/search/index.json (int8 vectors).
// Re-run after adding or changing products.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { AutoModel, AutoProcessor, RawImage } from "@huggingface/transformers";
import { demoProducts } from "../src/data/demo-products.ts";
import { imageUrl } from "../src/data/images.ts";
import {
  MODEL_ID,
  MODEL_DTYPE,
  embedCrops,
} from "../src/lib/search/embed-core.mjs";

const sanitary = JSON.parse(readFileSync("src/data/sanitaryware.json", "utf8"));

const processor = await AutoProcessor.from_pretrained(MODEL_ID);
const model = await AutoModel.from_pretrained(MODEL_ID, { dtype: MODEL_DTYPE });

const items = [];
const toInt8 = (v) =>
  Buffer.from(
    Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round(x * 127))))
      .buffer,
  ).toString("base64");

async function add(base, sources) {
  const vectors = [];
  for (const src of sources) {
    try {
      const img = await RawImage.read(src);
      // Index the whole image only; the visitor's photo gets the extra crops
      const [v] = await embedCrops(processor, model, img, { crops: false });
      vectors.push(toInt8(v));
    } catch (e) {
      console.warn("skip", base.id, src.slice(0, 80), String(e).slice(0, 80));
    }
  }
  if (vectors.length) items.push({ ...base, vectors });
}

for (const p of demoProducts) {
  await add(
    {
      id: `tile:${p.slug}`,
      kind: "tile",
      name: p.name,
      href: `/collections/${p.slug}`,
      image: imageUrl(p.image, 320),
      sample: !!p.isDemo,
      group: p.category,
    },
    [imageUrl(p.image, 448)],
  );
  process.stdout.write(".");
}
for (const f of sanitary.products) {
  await add(
    {
      id: `fitting:${f.slug}`,
      kind: "fitting",
      name: `${f.series ? f.series + " " : ""}${f.name}`,
      code: f.code,
      href: `/sanitaryware/${f.slug}`,
      image: f.images[0]?.src,
      sample: false,
      group: f.category,
    },
    f.images.map((im) => `public${im.src}`),
  );
  process.stdout.write(".");
}

mkdirSync("public/search", { recursive: true });
const out = {
  model: MODEL_ID,
  dtype: MODEL_DTYPE,
  dims: 384,
  built: new Date().toISOString().slice(0, 10),
  items,
};
writeFileSync("public/search/index.json", JSON.stringify(out));
console.log(
  `\n${items.length} products, ${items.reduce((n, i) => n + i.vectors.length, 0)} images -> public/search/index.json`,
);
