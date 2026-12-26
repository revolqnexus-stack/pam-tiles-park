import { business } from "@/data/business";
import { collectionName, finishName } from "@/data/categories";
import { formatSize } from "@/lib/format";
import type { Product } from "@/types/product";
import { buildMessage, whatsappUrl, type MessageInput, type ProductLine } from "./messages";

export type { EnquiryKind, MessageInput, ProductLine } from "./messages";
export { buildMessage } from "./messages";

export function productLine(product: Product, siteUrl?: string): ProductLine {
  return {
    name: product.name,
    category: collectionName(product.category),
    finish: finishName(product.finish),
    size: product.size ? formatSize(product.size) : undefined,
    referenceCode: product.referenceCode,
    url: siteUrl ? `${siteUrl.replace(/\/$/, "")}/collections/${product.slug}` : undefined,
  };
}

export function enquiryUrl(input: Omit<MessageInput, "businessName">): string {
  return whatsappUrl(business.phone.whatsapp, buildMessage({ ...input, businessName: business.name }));
}

/** "Ask price" link for a sanitaryware item */
export function fittingPriceUrl(f: { name: string; code: string; category: string; slug: string }, brand: string, base?: string): string {
  return enquiryUrl({
    kind: "price",
    fitting: {
      brand,
      name: f.name,
      code: f.code,
      category: f.category,
      url: base ? `${base.replace(/\/$/, "")}/sanitaryware/${f.slug}` : undefined,
    },
  });
}

export function quickWhatsappUrl(text?: string): string {
  return whatsappUrl(
    business.phone.whatsapp,
    text ?? `Hello ${business.name}. I have a question about tiles and surfaces.`,
  );
}
