// How often does Scan and find put the right product first?
//
//   node scripts/eval-visual-search.mjs
//
// 1. Phone-like photos: each catalogue image is degraded the way a phone
//    snapshot would be (off-centre crop, tilt, perspective, exposure shift,
//    colour cast, blur, JPEG) and searched with the browser's multi-crop path.
// 2. Other view: fittings with two different photos are searched with one
//    photo while that photo is removed from the index.
// Reports top-1 and top-5 hit rates.
import { readFileSync } from "node:fs";
import { AutoModel, AutoProcessor, RawImage } from "@huggingface/transformers";
import sharp from "sharp";
import {
  MODEL_DTYPE,
  MODEL_ID,
  embedCrops,
} from "../src/lib/search/embed-core.mjs";
import { decodeIndex, rank } from "../src/lib/search/rank.mjs";
import { demoProducts } from "../src/data/demo-products.ts";
import { imageUrl } from "../src/data/images.ts";

const index = decodeIndex(
  JSON.parse(readFileSync("public/search/index.json", "utf8")),
);
const processor = await AutoProcessor.from_pretrained(MODEL_ID);
const model = await AutoModel.from_pretrained(MODEL_ID, { dtype: MODEL_DTYPE });
const sanitary = JSON.parse(readFileSync("src/data/sanitaryware.json", "utf8"));

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

async function phoneLike(buf) {
  const img = sharp(buf);
  const { width: w, height: h } = await img.metadata();
  const cw = Math.round(w * (0.7 + 0.2 * rnd())),
    ch = Math.round(h * (0.7 + 0.2 * rnd()));
  const left = Math.round((w - cw) * rnd()),
    top = Math.round((h - ch) * rnd());
  return sharp(buf)
    .extract({ left, top, width: cw, height: ch })
    .rotate(-10 + 20 * rnd(), { background: { r: 120, g: 110, b: 100 } })
    .affine(
      [
        [1, 0.12 * (rnd() - 0.5)],
        [0.12 * (rnd() - 0.5), 1],
      ],
      { background: { r: 120, g: 110, b: 100 } },
    )
    .modulate({
      brightness: 0.75 + 0.5 * rnd(),
      saturation: 0.8 + 0.4 * rnd(),
      hue: Math.round(-12 + 24 * rnd()),
    })
    .blur(0.3 + 1.2 * rnd())
    .jpeg({ quality: 55 + Math.round(30 * rnd()) })
    .toBuffer();
}

async function query(buf) {
  const raw = await RawImage.fromBlob(new Blob([buf]));
  return embedCrops(processor, model, raw, { crops: true });
}

const stats = {};
const note = (k, pos) => {
  stats[k] ??= { n: 0, top1: 0, top5: 0 };
  stats[k].n++;
  if (pos === 0) stats[k].top1++;
  if (pos >= 0 && pos < 5) stats[k].top5++;
};

const sources = [
  ...demoProducts.map((p) => ({
    id: `tile:${p.slug}`,
    kind: "tile",
    src: imageUrl(p.image, 448),
  })),
  ...sanitary.products.map((f) => ({
    id: `fitting:${f.slug}`,
    kind: "fitting",
    src: `public${f.images[0].src}`,
  })),
];
for (const s of sources) {
  const buf = s.src.startsWith("http")
    ? Buffer.from(await (await fetch(s.src)).arrayBuffer())
    : readFileSync(s.src);
  const vecs = await query(await phoneLike(buf));
  const pos = rank(index, vecs).findIndex((r) => r.item.id === s.id);
  note(`phone-like ${s.kind}`, pos);
  const top = rank(index, vecs)[0].item;
  note(
    `phone-like ${s.kind} same type`,
    top.group === index.items.find((i) => i.id === s.id).group ? 0 : -1,
  );
  process.stdout.write(pos === 0 ? "." : pos < 5 ? "+" : "x");
}
console.log();

// Other view: query with one photo, hide that exact photo from the index
for (const f of sanitary.products.filter((f) => f.images.length >= 2)) {
  const id = `fitting:${f.slug}`;
  const item = index.items.find((i) => i.id === id);
  const qs = await query(readFileSync(`public${f.images[1].src}`));
  const hidden = {
    ...index,
    items: index.items.map((i) =>
      i === item ? { ...i, vectors: i.vectors.slice(0, 1) } : i,
    ),
  };
  const ranked = rank(hidden, qs);
  const pos = ranked.findIndex((r) => r.item.id === id);
  note("other view fitting", pos);
  // Similar: is the top result at least the same kind of fitting?
  note("other view same type", ranked[0].item.group === f.category ? 0 : -1);
  process.stdout.write(pos === 0 ? "." : pos < 5 ? "+" : "x");
}
console.log();
for (const [k, s] of Object.entries(stats)) {
  console.log(
    `${k.padEnd(22)} n=${String(s.n).padStart(3)}  top-1 ${((100 * s.top1) / s.n).toFixed(1)}%  top-5 ${((100 * s.top5) / s.n).toFixed(1)}%`,
  );
}
