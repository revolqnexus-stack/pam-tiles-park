import { z } from "zod";

export const FITTING_CATEGORIES = [
  "basins",
  "wcs-bidets",
  "faucets",
  "showers",
  "shower-enclosures",
  "bathtubs",
  "whirlpools",
  "spas",
  "sauna-steam",
] as const;

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

const image = z.object({
  // Uploaded (https) or bundled (/sanitaryware/...) images only
  src: z.string().refine((v) => /^https:\/\//.test(v) || /^\/sanitaryware\/[\w./-]+$/.test(v), "Use an uploaded image."),
  w: z.number().int().min(1).max(10000),
  h: z.number().int().min(1).max(10000),
  kind: z.enum(["photo", "cutout"]),
});

export const fittingFormSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Add a product name.").max(160),
  slug: z
    .string()
    .trim()
    .min(2, "Add a URL slug.")
    .max(120)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only."),
  brand: z.string().trim().min(1, "Add the brand.").max(60),
  category: z.enum(FITTING_CATEGORIES, { message: "Choose a category." }),
  series: optional(80),
  code: z.string().trim().min(2, "Add the product code from the catalogue.").max(60),
  also_available: z
    .string()
    .max(1000)
    .transform((v) =>
      v
        .split(/[\n,]/)
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 20),
    ),
  description: optional(2000),
  specs: z
    .string()
    .trim()
    .max(4000)
    .transform((v, ctx) => {
      const specs: { label: string; value: string }[] = [];
      for (const line of v.split("\n").map((l) => l.trim()).filter(Boolean)) {
        const i = line.indexOf(":");
        if (i < 1) {
          ctx.addIssue({ code: "custom", message: `Write each line as "Label: value". Check: ${line.slice(0, 40)}` });
          return z.NEVER;
        }
        specs.push({ label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() });
      }
      return specs;
    }),
  images: z
    .string()
    .transform((v, ctx) => {
      try {
        return JSON.parse(v || "[]");
      } catch {
        ctx.addIssue({ code: "custom", message: "Images could not be read." });
        return z.NEVER;
      }
    })
    .pipe(z.array(image).min(1, "Upload at least one photo.").max(6, "Up to 6 photos.")),
  trending: z.boolean(),
  published: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(99999).default(0),
});

export function fittingFormFromData(fd: FormData) {
  return {
    id: String(fd.get("id") ?? ""),
    name: String(fd.get("name") ?? ""),
    slug: String(fd.get("slug") ?? ""),
    brand: String(fd.get("brand") ?? ""),
    category: String(fd.get("category") ?? ""),
    series: String(fd.get("series") ?? ""),
    code: String(fd.get("code") ?? ""),
    also_available: String(fd.get("also_available") ?? ""),
    description: String(fd.get("description") ?? ""),
    specs: String(fd.get("specs") ?? ""),
    images: String(fd.get("images") ?? "[]"),
    trending: fd.get("trending") === "on",
    published: fd.get("published") === "on",
    sort_order: String(fd.get("sort_order") ?? "0"),
  };
}
