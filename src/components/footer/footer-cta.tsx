"use client";

import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { EnquiryButton } from "@/components/enquiry/enquiry-button";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { ButtonLink } from "@/components/ui/button";
import { business } from "@/data/business";

/**
 * Closing call to action above the footer index. Hidden where the page
 * already ends with the showroom details (home, showroom) and in the admin.
 */
const HIDDEN = new Set(["/", "/showroom"]);

export function FooterCta() {
  const pathname = usePathname();
  if (HIDDEN.has(pathname) || pathname.startsWith("/admin")) return null;

  return (
    <section aria-labelledby="footer-cta-title" className="border-b border-chalk/15">
      <div className="mx-auto grid max-w-[90rem] gap-8 px-6 py-16 md:py-20 lg:grid-cols-12 lg:items-end lg:px-12">
        <div className="lg:col-span-7">
          <p className="eyebrow text-stone">Plan your visit</p>
          <h2 id="footer-cta-title" className="heading-1 mt-4 max-w-2xl">
            See the surfaces <em>in daylight</em>, at full size.
          </h2>
        </div>
        <div className="flex flex-col gap-6 lg:col-span-5 lg:items-end">
          <p className="body-6 max-w-sm text-chalk/70 lg:text-right">
            {business.address.line1}, {business.address.city}. Bring your measurements or a photo of the room.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink
              href={business.location.directionsUrl}
              variant="light"
              className="rounded-full"
              icon={<ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />}
            >
              Get directions
            </ButtonLink>
            <EnquiryButton request={{ kind: "visit" }} variant="outline-light" className="glass-dark rounded-full" icon={<WhatsAppIcon className="size-4" />}>
              Plan a visit
            </EnquiryButton>
          </div>
        </div>
      </div>
    </section>
  );
}
