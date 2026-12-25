"use client";

import { motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { EASE } from "@/components/ui/reveal";
import { EnquiryTray, type TrayItem } from "@/components/wishlist/enquiry-tray";
import { useEnquiry } from "./enquiry-provider";
import { WhatsAppIcon } from "./whatsapp-icon";

/**
 * Small, persistent enquiry action, with the enquiry tray beside it once
 * something is saved. Hidden where a page already has its own sticky
 * enquiry bar (product details) and in the admin area.
 */
export function FloatingWhatsApp({ catalogue }: { catalogue: TrayItem[] }) {
  const pathname = usePathname();
  const { openEnquiry } = useEnquiry();
  const reduce = useReducedMotion();

  const hidden = pathname.startsWith("/admin") || /^\/collections\/[^/]+$/.test(pathname);
  if (hidden) return null;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6 sm:flex-row sm:items-center">
      {pathname !== "/wishlist" && <EnquiryTray catalogue={catalogue} />}
      <motion.button
        type="button"
        onClick={() => openEnquiry()}
        initial={{ opacity: 0, y: reduce ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 1.2 }}
        className="group flex h-12 items-center gap-3 rounded-full border border-chalk/15 border-t-chalk/25 bg-graphite/85 pr-5 pl-4 text-chalk shadow-[inset_0_1px_0_rgb(250_249_246/0.12),0_12px_32px_-12px_rgba(37,37,34,0.6)] backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 ease-soft hover:bg-olive/90 active:scale-[0.98]"
        aria-label="Enquire on WhatsApp"
      >
        <WhatsAppIcon className="size-5" />
        <span className="button-sm uppercase tracking-[0.14em]">Enquire</span>
      </motion.button>
    </div>
  );
}
