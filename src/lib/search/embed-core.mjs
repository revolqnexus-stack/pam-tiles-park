// Shared by the browser and scripts/build-visual-index.mjs so both sides
// embed images identically.

export const MODEL_ID = "onnx-community/dinov2-small";
/** 8 bit quantised weights: 24 MB download, cached by the browser */
export const MODEL_DTYPE = "q8";

function normalise(v) {
  let n = 0;
  for (const x of v) n += x * x;
  n = Math.sqrt(n) || 1;
  return Array.from(v, (x) => x / n);
}

/**
 * DINOv2 image descriptor: the CLS token, L2 normalised.
 * token after the final layer norm (pooler_output), L2 normalised.
 *
 * With `crops`, also embeds a centre crop and the four quarter crops, so a
 * phone photo of a tile with a bit of floor or hand around it still matches
 * the tile itself. Returns one vector per crop.
 */
export async function embedCrops(
  processor,
  model,
  image,
  { crops = true } = {},
) {
  const views = [image];
  if (crops) {
    const { width: w, height: h } = image;
    const side = Math.round(Math.min(w, h) * 0.6);
    views.push(
      await image.crop([
        Math.round((w - side) / 2),
        Math.round((h - side) / 2),
        Math.round((w + side) / 2) - 1,
        Math.round((h + side) / 2) - 1,
      ]),
    );
    const hw = Math.floor(w / 2),
      hh = Math.floor(h / 2);
    for (const [x, y] of [
      [0, 0],
      [hw, 0],
      [0, hh],
      [hw, hh],
    ]) {
      views.push(await image.crop([x, y, x + hw - 1, y + hh - 1]));
    }
  }
  const out = [];
  for (const v of views) {
    const inputs = await processor(v);
    const res = await model(inputs);
    // CLS token = first row of the last hidden state ([1, tokens, 384])
    const t = res.pooler_output ?? res.last_hidden_state;
    const dims = t.dims[t.dims.length - 1];
    out.push(normalise(t.data.slice(0, dims)));
  }
  return out;
}
