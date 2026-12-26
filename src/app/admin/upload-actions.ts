"use server";

import { z } from "zod";
import { presignR2Put } from "@/lib/storage/r2";
import { VARIANT_WIDTHS, variantKey } from "@/lib/storage/variants";
import { requireStaff } from "@/lib/supabase/auth";

const input = z.object({
  folder: z.enum(["products", "fittings", "banners", "inspiration"]),
});

export type UploadTicket =
  | { ok: true; provider: "r2"; uploads: { width: number; uploadUrl: string; publicUrl: string }[] }
  | { ok: true; provider: "supabase" }
  | { ok: false; message: string };

/**
 * Hands the browser one signed PUT URL per stored width. Staff only. Keys are
 * random, so a URL can only ever create a new file, never overwrite one.
 */
export async function createUploadTicket(raw: { folder: string }): Promise<UploadTicket> {
  await requireStaff();
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Unknown upload folder." };

  const base = `${parsed.data.folder}/${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}`;
  const uploads = VARIANT_WIDTHS.map((width) => {
    const signed = presignR2Put(variantKey(base, width), "image/webp");
    return signed ? { width, ...signed } : null;
  });
  if (uploads.some((u) => u === null)) return { ok: true, provider: "supabase" };
  return { ok: true, provider: "r2", uploads: uploads as { width: number; uploadUrl: string; publicUrl: string }[] };
}
