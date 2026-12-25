import { z } from "zod";

/** Indian mobile numbers: optional +91 or 0, then 10 digits starting 6 to 9. */
const indianPhone = /^(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}$/;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Please keep this under ${max} characters.`)
    .optional()
    .or(z.literal(""));

export const enquiryKinds = ["general", "product", "visit", "bulk", "quotation"] as const;

/** Fields the visitor fills in before we open WhatsApp. */
export const enquiryFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "Please keep your name under 80 characters."),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || indianPhone.test(v), "Enter a 10 digit mobile number, for example 98765 43210."),
  locality: optionalText(80),
  preferredDate: optionalText(60),
  projectType: optionalText(120),
  approximateArea: optionalText(60),
  message: optionalText(500),
});

export type EnquiryFormValues = z.infer<typeof enquiryFormSchema>;

/** Payload accepted by POST /api/enquiries */
export const enquiryApiSchema = enquiryFormSchema.extend({
  kind: z.enum(enquiryKinds),
  productSlug: z.string().trim().max(120).optional(),
  summary: z.string().trim().max(2000),
  /** Honeypot. Real visitors never fill this. */
  website: z.string().max(0).optional(),
});

export type EnquiryApiPayload = z.infer<typeof enquiryApiSchema>;
