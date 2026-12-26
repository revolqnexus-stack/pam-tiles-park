import { z } from "zod";

const slug = z
  .string()
  .trim()
  .min(2, "Add a URL slug.")
  .max(120)
  .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only.");

const dimension = z
  .union([z.literal(""), z.coerce.number().int("Use whole millimetres.").min(20, "Too small.").max(4000, "Too large.")])
  .transform((v) => (v === "" ? null : v));

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

const imageUrl = z
  .string()
  .trim()
  .refine((v) => /^https:\/\//.test(v), "Use an https image address or upload a file.");

export const productFormSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Add a product name.").max(120),
  slug,
  category_id: z.string().min(1, "Choose a collection."),
  collections: z.array(z.string()).default([]),
  appearance: optional(160),
  finish: z.enum(["glossy", "matte", "satin", "structured"], { message: "Choose a finish." }),
  length_mm: dimension,
  width_mm: dimension,
  brand_id: optional(60),
  reference_code: optional(60),
  spaces: z.array(z.string()).default([]),
  usage: optional(160),
  description: optional(1200),
  specifications: z
    .string()
    .trim()
    .max(4000)
    .transform((v, ctx) => {
      // One "Label: value" pair per line
      const lines = v.split("\n").map((l) => l.trim()).filter(Boolean);
      const specs: { label: string; value: string }[] = [];
      for (const line of lines) {
        const i = line.indexOf(":");
        if (i < 1) {
          ctx.addIssue({ code: "custom", message: `Write each specification as "Label: value". Check: ${line.slice(0, 40)}` });
          return z.NEVER;
        }
        specs.push({ label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() });
      }
      return specs;
    }),
  image_url: imageUrl,
  room_image_url: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https:\/\//.test(v), "Use an https image address.")
    .transform((v) => (v === "" ? null : v)),
  featured: z.boolean(),
  trending: z.boolean(),
  published: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export type ProductFormInput = z.input<typeof productFormSchema>;
export type ProductFormData = z.output<typeof productFormSchema>;

export function productFormFromData(fd: FormData) {
  return {
    id: String(fd.get("id") ?? ""),
    name: String(fd.get("name") ?? ""),
    slug: String(fd.get("slug") ?? ""),
    category_id: String(fd.get("category_id") ?? ""),
    collections: fd.getAll("collections").map(String),
    appearance: String(fd.get("appearance") ?? ""),
    finish: String(fd.get("finish") ?? ""),
    length_mm: String(fd.get("length_mm") ?? ""),
    width_mm: String(fd.get("width_mm") ?? ""),
    brand_id: String(fd.get("brand_id") ?? ""),
    reference_code: String(fd.get("reference_code") ?? ""),
    spaces: fd.getAll("spaces").map(String),
    usage: String(fd.get("usage") ?? ""),
    description: String(fd.get("description") ?? ""),
    specifications: String(fd.get("specifications") ?? ""),
    image_url: String(fd.get("image_url") ?? ""),
    room_image_url: String(fd.get("room_image_url") ?? ""),
    featured: fd.get("featured") === "on",
    trending: fd.get("trending") === "on",
    published: fd.get("published") === "on",
    sort_order: String(fd.get("sort_order") ?? "0"),
  };
}
