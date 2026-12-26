/**
 * WhatsApp enquiry messages and click to chat URLs.
 * Kept free of app imports so it can be unit tested directly with Node.
 */

export type EnquiryKind = "general" | "product" | "visit" | "bulk" | "quotation" | "price";

/** A sanitaryware item, used by the "price" enquiry */
export type FittingLine = {
  brand: string;
  name: string;
  code: string;
  category: string;
  url?: string;
};

export type ProductLine = {
  name: string;
  category: string;
  finish: string;
  size?: string;
  referenceCode?: string | null;
  url?: string;
};

export type MessageInput = {
  kind: EnquiryKind;
  businessName: string;
  name?: string;
  phone?: string;
  locality?: string;
  preferredDate?: string;
  projectType?: string;
  approximateArea?: string;
  message?: string;
  roomType?: string;
  fitting?: FittingLine;
  product?: ProductLine;
  products?: ProductLine[];
  quantity?: {
    roomArea: string;
    tileSize: string;
    wastagePercent: number;
    estimatedTiles: number;
    productName?: string;
  };
};

const clean = (value: string | undefined | null): string =>
  (value ?? "").replace(/\s+/g, " ").trim().slice(0, 500);

function productBlock(p: ProductLine): string[] {
  const lines = [`Product: ${clean(p.name)}`, `Category: ${clean(p.category)}`, `Finish: ${clean(p.finish)}`];
  if (p.size) lines.push(`Size: ${clean(p.size)}`);
  if (p.referenceCode) lines.push(`Reference: ${clean(p.referenceCode)}`);
  if (p.url) lines.push(`Link: ${p.url}`);
  return lines;
}

export function buildMessage(input: MessageInput): string {
  const lines: string[] = [`Hello ${input.businessName}.`];

  switch (input.kind) {
    case "product":
      lines.push("I am interested in the following tile:", "");
      if (input.product) lines.push(...productBlock(input.product));
      if (input.roomType) lines.push(`For: ${clean(input.roomType)}`);
      lines.push("", "Could you share more details?");
      break;

    case "price":
      lines.push("Could you share the price of this item?", "");
      if (input.fitting) {
        const f = input.fitting;
        lines.push(`Product: ${clean(f.brand)} ${clean(f.name)}`, `Code: ${clean(f.code)}`, `Category: ${clean(f.category)}`);
        if (f.url) lines.push(`Link: ${f.url}`);
      }
      lines.push("", "Is it in stock at the showroom?");
      break;

    case "visit":
      lines.push("I would like to visit the showroom.");
      if (input.preferredDate) lines.push(`Preferred day: ${clean(input.preferredDate)}`);
      if (input.projectType) lines.push(`Looking for: ${clean(input.projectType)}`);
      lines.push("Please let me know a good time to come.");
      break;

    case "bulk":
      lines.push("I have a bulk or commercial requirement.");
      if (input.projectType) lines.push(`Project: ${clean(input.projectType)}`);
      if (input.approximateArea) lines.push(`Approximate area: ${clean(input.approximateArea)}`);
      lines.push("Could you help with options and a quotation?");
      break;

    case "quotation":
      lines.push("I would like a quotation for tiles.", "");
      if (input.quantity) {
        const q = input.quantity;
        if (q.productName) lines.push(`Surface: ${clean(q.productName)}`);
        lines.push(
          `Room area: ${clean(q.roomArea)}`,
          `Tile size: ${clean(q.tileSize)}`,
          `Wastage allowance: ${q.wastagePercent}%`,
          `Estimated tiles: ${q.estimatedTiles}`,
        );
      }
      if (input.product) lines.push(...productBlock(input.product));
      if (input.roomType) lines.push(`Room: ${clean(input.roomType)}`);
      lines.push("", "Please share pricing and availability.");
      break;

    case "general":
    default:
      if (input.products && input.products.length > 0) {
        lines.push(`I have shortlisted ${input.products.length} ${input.products.length === 1 ? "surface" : "surfaces"} on your website:`);
        input.products.forEach((p, i) => {
          // Name in bold (WhatsApp *markup*), then the spec line and link
          lines.push("", `${i + 1}. *${clean(p.name)}*`);
          const spec = [clean(p.category), clean(p.finish), p.size ? clean(p.size) : "Size to confirm"];
          lines.push(`   ${spec.join(" · ")}`);
          if (p.referenceCode) lines.push(`   Ref: ${clean(p.referenceCode)}`);
          if (p.url) lines.push(`   ${p.url}`);
        });
        lines.push("", "Could you share prices and availability?");
      } else {
        lines.push("I have a question about tiles and surfaces.");
      }
      break;
  }

  const message = clean(input.message);
  if (message) lines.push("", message);

  const about: string[] = [];
  if (clean(input.name)) about.push(`Name: ${clean(input.name)}`);
  if (clean(input.phone)) about.push(`Phone: ${clean(input.phone)}`);
  if (clean(input.locality)) about.push(`Area: ${clean(input.locality)}`);
  if (about.length) lines.push("", ...about);

  return lines.join("\n");
}

/** Builds a wa.me link. The phone must be digits only, in international format. */
export function whatsappUrl(phoneDigits: string, message: string): string {
  const digits = phoneDigits.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
