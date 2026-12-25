"use client";

import { Heart, Trash2 } from "lucide-react";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { useEnquiry } from "@/components/enquiry/enquiry-provider";
import { buttonClass } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { collectionName, finishName } from "@/data/categories";
import { formatSize } from "@/lib/format";
import type { Product } from "@/types/product";
import { useWishlist } from "./wishlist-store";

export function WishlistView({ products }: { products: Product[] }) {
  const { items, remove, clear } = useWishlist();
  const { openEnquiry } = useEnquiry();
  const saved = items.map((slug) => products.find((p) => p.slug === slug)).filter((p): p is Product => Boolean(p));

  if (saved.length === 0) {
    return (
      <div className="flex flex-col items-start gap-6 border border-line px-6 py-16 md:px-12">
        <Heart aria-hidden className="size-6 text-bronze" strokeWidth={1.5} />
        <p className="heading-3">Nothing saved yet.</p>
        <p className="body-6 max-w-md text-ink-soft">
          Tap the heart on any surface to keep it here. Your list stays on this device, so you can show it in the showroom or
          send it to us in one message.
        </p>
        <Link href="/collections" className={buttonClass("solid")}>
          Browse collections
        </Link>
      </div>
    );
  }

  const lines = saved.map((p) => ({
    name: p.name,
    category: collectionName(p.category),
    finish: finishName(p.finish),
    size: p.size ? formatSize(p.size) : undefined,
    referenceCode: p.referenceCode,
  }));

  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <ul className="border-t border-line lg:col-span-8">
        {saved.map((p) => (
          <li key={p.slug} className="grid grid-cols-[6rem_1fr_auto] items-center gap-4 border-b border-line py-4 md:grid-cols-[8rem_1fr_auto] md:gap-6">
            <Link href={`/collections/${p.slug}`} className="relative aspect-square bg-stone">
              <Photo name={p.image} alt={p.name} sizes="8rem" />
            </Link>
            <div className="min-w-0">
              <p className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{collectionName(p.category)}</p>
              <Link href={`/collections/${p.slug}`} className="heading-4 mt-1 block hover:text-olive">
                {p.name}
              </Link>
              <p className="body-6 mt-1 text-ink-soft">
                {finishName(p.finish)}
                {p.size ? ` · ${formatSize(p.size)}` : ""}
              </p>
            </div>
            <button
              type="button"
              onClick={() => remove(p.slug)}
              className="grid size-11 place-items-center text-ink-soft transition-colors duration-300 ease-soft hover:bg-stone/50 hover:text-graphite"
              aria-label={`Remove ${p.name}`}
            >
              <Trash2 aria-hidden className="size-4" strokeWidth={1.5} />
            </button>
          </li>
        ))}
      </ul>
      <aside className="lg:col-span-4">
        <div className="bg-chalk p-6 md:p-8 lg:sticky lg:top-28">
          <p className="heading-4">
            {saved.length} saved {saved.length === 1 ? "surface" : "surfaces"}
          </p>
          <p className="body-6 mt-2 text-ink-soft">Send the whole list in one WhatsApp message and we will reply with details and availability.</p>
          <button type="button" onClick={() => openEnquiry({ kind: "general", products: lines })} className={buttonClass("olive", "mt-6 w-full")}>
            <WhatsAppIcon className="size-4" /> Enquire about these
          </button>
          <button type="button" onClick={clear} className="mt-4 min-h-11 w-full body-5 text-ink-soft underline underline-offset-4 hover:text-graphite">
            Clear list
          </button>
        </div>
      </aside>
    </div>
  );
}
