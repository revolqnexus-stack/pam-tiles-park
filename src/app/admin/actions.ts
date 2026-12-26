"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/supabase/auth";
import { fittingFormFromData, fittingFormSchema } from "@/lib/validation/fitting";
import { productFormFromData, productFormSchema } from "@/lib/validation/product";

export type FormState = { ok: boolean; message: string; fieldErrors?: Record<string, string> } | null;

/** Every action re-checks staff membership. RLS enforces the same rule in the database. */

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireStaff();
  const parsed = productFormSchema.safeParse(productFormFromData(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, message: "Some fields need attention.", fieldErrors };
  }

  const { id, ...row } = parsed.data;
  const collections = Array.from(new Set([row.category_id, ...row.collections]));
  const payload = { ...row, collections, is_demo: false };

  const result = id
    ? await supabase.from("products").update(payload).eq("id", id).select("id").single()
    : await supabase.from("products").insert(payload).select("id").single();

  if (result.error) {
    const duplicate = result.error.code === "23505";
    return {
      ok: false,
      message: duplicate ? "Another product already uses that slug." : `Could not save: ${result.error.message}`,
      fieldErrors: duplicate ? { slug: "Already in use." } : undefined,
    };
  }

  updateTag("products");
  if (!id) redirect(`/admin/products/${result.data.id}?saved=1`);
  return { ok: true, message: "Saved. The public catalogue is updated." };
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireStaff();
  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("products").delete().eq("id", id);
  updateTag("products");
  redirect("/admin/products");
}

export async function toggleProductPublished(formData: FormData) {
  const { supabase } = await requireStaff();
  const id = z.string().uuid().parse(formData.get("id"));
  const published = formData.get("published") === "true";
  await supabase.from("products").update({ published }).eq("id", id);
  updateTag("products");
}

export async function saveFitting(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireStaff();
  const parsed = fittingFormSchema.safeParse(fittingFormFromData(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, message: "Some fields need attention.", fieldErrors };
  }

  const { id, ...payload } = parsed.data;
  const result = id
    ? await supabase.from("fittings").update(payload).eq("id", id).select("id").single()
    : await supabase.from("fittings").insert(payload).select("id").single();

  if (result.error) {
    const duplicate = result.error.code === "23505";
    return {
      ok: false,
      message: duplicate ? "Another product already uses that slug." : `Could not save: ${result.error.message}`,
      fieldErrors: duplicate ? { slug: "Already in use." } : undefined,
    };
  }

  updateTag("fittings");
  if (!id) redirect(`/admin/sanitaryware/${result.data.id}?saved=1`);
  return { ok: true, message: "Saved. The sanitaryware page is updated." };
}

export async function deleteFitting(formData: FormData) {
  const { supabase } = await requireStaff();
  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("fittings").delete().eq("id", id);
  updateTag("fittings");
  redirect("/admin/sanitaryware");
}

export async function toggleFittingFlag(formData: FormData) {
  const { supabase } = await requireStaff();
  const id = z.string().uuid().parse(formData.get("id"));
  const field = z.enum(["published", "trending"]).parse(formData.get("field"));
  const value = formData.get("value") === "true";
  await supabase.from("fittings").update({ [field]: value }).eq("id", id);
  updateTag("fittings");
}

const statuses = ["new", "contacted", "quoted", "won", "closed"] as const;

export async function updateEnquiryStatus(formData: FormData) {
  const { supabase } = await requireStaff();
  const id = z.string().uuid().parse(formData.get("id"));
  const status = z.enum(statuses).parse(formData.get("status"));
  await supabase.from("enquiries").update({ status }).eq("id", id);
  updateTag("enquiries");
}

export async function signOut() {
  const { supabase } = await requireStaff();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
