"use client";

import { usePathname } from "next/navigation";
import { EnquiryTray, type TrayItem } from "@/components/wishlist/enquiry-tray";

/**
 * The enquiry tray, shown in the corner once something is saved. Enquire
 * itself now lives in the header. Hidden where a page already has its own
 * sticky enquiry bar (product details) and in the admin area.
 */
export function FloatingWhatsApp({ catalogue }: { catalogue: TrayItem[] }) {
  const pathname = usePathname();
  const hidden = pathname.startsWith("/admin") || pathname === "/wishlist" || /^\/collections\/[^/]+$/.test(pathname);
  if (hidden) return null;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6 sm:flex-row sm:items-center">
      <EnquiryTray catalogue={catalogue} />
    </div>
  );
}
