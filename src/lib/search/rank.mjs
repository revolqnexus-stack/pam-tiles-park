// Ranking for Scan and find. Plain JS so the browser and Node scripts share it.

/** Decode the int8 base64 vectors in public/search/index.json */
export function decodeIndex(raw) {
  const dec = (b64) => {
    const bin =
      typeof atob === "function"
        ? atob(b64)
        : Buffer.from(b64, "base64").toString("binary");
    const v = new Float32Array(bin.length);
    let n = 0;
    for (let i = 0; i < bin.length; i++) {
      const x = (bin.charCodeAt(i) << 24) >> 24; // signed byte
      v[i] = x / 127;
      n += v[i] * v[i];
    }
    n = Math.sqrt(n) || 1;
    for (let i = 0; i < v.length; i++) v[i] /= n;
    return v;
  };
  return {
    ...raw,
    items: raw.items.map((it) => ({ ...it, vectors: it.vectors.map(dec) })),
  };
}

const dot = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

/**
 * Score every product: best cosine similarity between any crop of the query
 * and any image of the product. Returns all products, best first.
 */
export function rank(index, queryVectors, { kind } = {}) {
  const out = [];
  for (const item of index.items) {
    if (kind && item.kind !== kind) continue;
    let best = -1;
    for (const q of queryVectors)
      for (const v of item.vectors) best = Math.max(best, dot(q, v));
    out.push({ item, score: best });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Plain words for a similarity score, tuned on scripts/eval-visual-search.mjs */
export function matchLabel(score) {
  if (score >= 0.8) return "Very close match";
  if (score >= 0.6) return "Similar";
  return "Loosely similar";
}
