"use client";

import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { useEnquiry } from "@/components/enquiry/enquiry-provider";
import { buttonClass } from "@/components/ui/button";
import type { ProductLine } from "@/lib/whatsapp/messages";

type Props = { product: ProductLine; slug: string };

/** Primary enquiry action, plus a sticky version for phones. */
export function ProductEnquiry({ product, slug }: Props) {
  const { openEnquiry } = useEnquiry();
  const open = () => openEnquiry({ kind: "product", product, productSlug: slug });
  return (
    <>
      <button type="button" onClick={open} className={buttonClass("olive", "w-full")}>
        <WhatsAppIcon className="size-4" />
        Enquire on WhatsApp
      </button>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-line bg-ivory/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="title-4 truncate">{product.name}</p>
          <p className="caption-5 truncate text-ink-soft">
            {product.category} · {product.finish}
          </p>
        </div>
        <button type="button" onClick={open} className={buttonClass("olive", "shrink-0 px-4")}>
          <WhatsAppIcon className="size-4" />
          Enquire
        </button>
      </div>
      {/* Keeps the footer clear of the fixed bar on phones */}
      <div aria-hidden className="fixed-bar-spacer" />
    </>
  );
}
