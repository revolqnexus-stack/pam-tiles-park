import { analysisSchema, type RoomAnalysis } from "./contract";

/** Base URL of the analysis service; unset means AI analysis is unavailable. */
export const ENGINE_URL =
  process.env.NEXT_PUBLIC_VISUALISER_URL?.replace(/\/$/, "") ?? "";
export const engineAvailable = ENGINE_URL.length > 0;

/** Upload size: the service works at 2048 px, so larger photos only cost bandwidth. */
const UPLOAD_LONG_EDGE = 2048;

export class EngineError extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }
}

/** Decode with EXIF orientation applied, downscale, re-encode as JPEG. */
export async function preparePhoto(
  file: Blob,
): Promise<{ blob: Blob; bitmap: ImageBitmap }> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new EngineError(
      "Use a JPEG, PNG or WebP photo. iPhone HEIC photos can be shared as JPEG from the Photos app.",
    );
  }
  if (file.size > 25 * 1024 * 1024)
    throw new EngineError("The photo is over 25 MB. Use a smaller photo.");
  let src: ImageBitmap;
  try {
    src = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new EngineError("This file could not be read as a photo.");
  }
  const s = Math.min(1, UPLOAD_LONG_EDGE / Math.max(src.width, src.height));
  const w = Math.round(src.width * s);
  const h = Math.round(src.height * s);
  const canvas = new OffscreenCanvas(w, h);
  canvas.getContext("2d")!.drawImage(src, 0, 0, w, h);
  src.close();
  const blob = await canvas.convertToBlob({
    type: "image/jpeg",
    quality: 0.92,
  });
  const bitmap = await createImageBitmap(blob);
  return { blob, bitmap };
}

export async function analyseRoom(
  photo: Blob,
  signal?: AbortSignal,
): Promise<RoomAnalysis> {
  if (!engineAvailable)
    throw new EngineError("Automatic detection is not connected yet.");
  const body = new FormData();
  body.append("photo", photo, "room.jpg");
  let res: Response;
  try {
    res = await fetch(`${ENGINE_URL}/v1/analyse`, {
      method: "POST",
      body,
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new EngineError(
      "The analysis service could not be reached. Check your connection and try again.",
    );
  }
  if (!res.ok) {
    const detail = await res
      .json()
      .then((j: { detail?: unknown }) =>
        typeof j.detail === "string" ? j.detail : "",
      )
      .catch(() => "");
    throw new EngineError(
      detail || `Analysis failed (${res.status}). Try another photo.`,
      res.status,
    );
  }
  const parsed = analysisSchema.safeParse(await res.json());
  if (!parsed.success)
    throw new EngineError("The analysis service sent an unexpected reply.");
  return parsed.data;
}
