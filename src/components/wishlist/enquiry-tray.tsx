"use client";

import { Heart, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { useEnquiry } from "@/components/enquiry/enquiry-provider";
import { buttonClass } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Sheet } from "@/components/ui/sheet";
import { EASE } from "@/components/ui/reveal";
import type { ProductLine } from "@/lib/whatsapp/messages";
import { useWishlist } from "./wishlist-store";

export type TrayItem = ProductLine & { slug: string; image: string };

/**
 * Enquiry tray. Appears once something is saved with a heart and gathers the
 * saved tiles into one WhatsApp message with names and sizes, sent through
 * the usual enquiry preview.
 */
export function EnquiryTray({ catalogue }: { catalogue: TrayItem[] }) {
  const { items, remove } = useWishlist();
  const { openEnquiry } = useEnquiry();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const saved = items.map((slug) => catalogue.find((p) => p.slug === slug)).filter((p): p is TrayItem => Boolean(p));

  const send = () => {
    setOpen(false);
    openEnquiry({
      kind: "general",
      products: saved.map((p) => ({ name: p.name, category: p.category, finish: p.finish, size: p.size, referenceCode: p.referenceCode, url: p.url })),
    });
  };

  return (
    <>
      <AnimatePresence>
        {saved.length > 0 && (
          <motion.button
            key="tray"
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 16 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="glass group flex h-12 items-center gap-3 rounded-full pr-5 pl-4 text-graphite transition-transform duration-300 ease-soft hover:-translate-y-0.5 active:scale-[0.98]"
            aria-label={`Open enquiry tray, ${saved.length} saved`}
          >
            <Heart aria-hidden className="size-4 text-bronze" strokeWidth={1.5} fill="currentColor" />
            <span className="button-sm uppercase tracking-[0.14em] tabular-nums">{saved.length} saved</span>
          </motion.button>
        )}
      </AnimatePresence>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Your enquiry tray"
        description="Send every saved tile in one WhatsApp message. You can check the message before it opens."
      >
        {saved.length === 0 ? (
          <div className="flex flex-col items-start gap-4">
            <p className="body-6 text-ink-soft">Nothing saved yet. Tap the heart on any surface to add it here.</p>
            <Link href="/collections" onClick={() => setOpen(false)} className={buttonClass("outline")}>
              Browse collections
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <ul className="border-t border-line">
              {saved.map((p) => (
                <li key={p.slug} className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 border-b border-line py-3">
                  <Link href={`/collections/${p.slug}`} onClick={() => setOpen(false)} className="relative aspect-square bg-stone">
                    <Photo name={p.image} alt={p.name} sizes="4rem" />
                  </Link>
                  <div className="min-w-0">
                    <p className="title-3 truncate">{p.name}</p>
                    <p className="body-6 text-ink-soft tabular-nums">{p.size ?? "Size on request"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(p.slug)}
                    aria-label={`Remove ${p.name}`}
                    className="grid size-11 place-items-center text-ink-soft transition-colors duration-300 ease-soft hover:bg-stone/50 hover:text-graphite"
                  >
                    <X aria-hidden className="size-4" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={send} className={buttonClass("olive", "w-full")}>
              <WhatsAppIcon className="size-4" /> Send {saved.length} {saved.length === 1 ? "tile" : "tiles"} on WhatsApp
            </button>
            <Link href="/wishlist" onClick={() => setOpen(false)} className="self-center body-5 text-ink-soft underline underline-offset-4 hover:text-graphite">
              Open the full saved list
            </Link>
          </div>
        )}
      </Sheet>
    </>
  );
}
