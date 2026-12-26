"use client";

import { useState } from "react";
import { createUploadTicket } from "@/app/admin/upload-actions";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export type UploadedImage = { src: string; w: number; h: number };

const MAX_BYTES = 20 * 1024 * 1024;

/** Draws the photo at `width` (never upscaled) and encodes it as WebP */
async function encode(bitmap: ImageBitmap, width: number): Promise<{ blob: Blob; w: number; h: number }> {
  const w = Math.min(width, bitmap.width);
  const h = Math.round((bitmap.height / bitmap.width) * w);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
  if (!blob) throw new Error("This browser could not convert the image. Try Chrome or Safari.");
  return { blob, w, h };
}

/**
 * Resizes in the browser, then uploads straight to Cloudflare R2 with signed
 * URLs from the server (or to Supabase Storage when R2 is not set up).
 * Phones never download more than they need, and no image goes through the app server.
 */
export async function uploadImage(file: File, folder: "products" | "fittings"): Promise<UploadedImage> {
  if (!/^image\/(jpeg|png|webp|avif|heic|heif)$/.test(file.type)) throw new Error("Use a JPG, PNG, WebP or HEIC photo.");
  if (file.size > MAX_BYTES) throw new Error("That photo is over 20 MB. Export a smaller copy and try again.");

  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Could not read that photo. Try saving it as a JPG first.");
  });
  const ticket = await createUploadTicket({ folder });
  if (!ticket.ok) throw new Error(ticket.message);

  if (ticket.provider === "r2") {
    let main: UploadedImage | null = null;
    for (const u of ticket.uploads) {
      const { blob, w, h } = await encode(bitmap, u.width);
      const res = await fetch(u.uploadUrl, { method: "PUT", body: blob, headers: { "content-type": "image/webp" } });
      if (!res.ok) throw new Error(`Upload failed (${res.status}). Check the R2 CORS settings allow this site.`);
      if (u.width === 1600) main = { src: u.publicUrl, w, h };
    }
    return main!;
  }

  const supabase = createBrowserSupabase();
  if (!supabase) throw new Error("Uploads need Supabase or R2 to be configured.");
  const { blob, w, h } = await encode(bitmap, 1600);
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from("surfaces").upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return { src: supabase.storage.from("surfaces").getPublicUrl(path).data.publicUrl, w, h };
}

/** File picker button with status text */
export function UploadButton({ folder, onUploaded, label = "Upload" }: { folder: "products" | "fittings"; onUploaded: (img: UploadedImage) => void; label?: string }) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <span className="flex flex-col gap-1">
      <label className={`inline-flex min-h-11 cursor-pointer items-center justify-center border border-line px-4 button-sm whitespace-nowrap hover:border-graphite ${busy ? "pointer-events-none opacity-50" : ""}`}>
        {busy ? "Uploading…" : label}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setBusy(true);
            setStatus(null);
            try {
              onUploaded(await uploadImage(file, folder));
              setStatus("Uploaded.");
            } catch (err) {
              setStatus(err instanceof Error ? err.message : "Upload failed.");
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      {status && (
        <span role="status" className="caption-5 text-ink-soft">
          {status}
        </span>
      )}
    </span>
  );
}
