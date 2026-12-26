"use client";

import { ArrowUpRight } from "lucide-react";
import { usePathname } from "next/navigation";
import { EnquiryButton } from "@/components/enquiry/enquiry-button";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { ButtonLink } from "@/components/ui/button";
import { business } from "@/data/business";

/**
 * Closing scene above the footer index: the invitation set large, the
 * address, the two ways to act, and the map. Hidden on the showroom page,
 * which already is all of this, and in the admin.
 */
export function FooterCta() {
  const pathname = usePathname();
  if (pathname === "/showroom" || pathname.startsWith("/admin")) return null;

  const { lat, lng } = business.location;
  const { address } = business;

  return (
    <section aria-labelledby="footer-cta-title" className="border-b border-chalk/15">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-6 py-20 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-12">
        <div className="lg:col-span-6">
          <p className="eyebrow text-stone">Visit the showroom</p>
          <h2 id="footer-cta-title" className="display-1 mt-6 max-w-2xl text-balance">
            See the surfaces <em>in daylight</em>, at full size.
          </h2>
          <address className="mt-8 not-italic">
            <span className="block font-serif text-2xl leading-8 text-chalk">
              {address.line1}, {address.city}
            </span>
            <span className="body-6 mt-1 block text-chalk/60">Bring your measurements or a photo of the room.</span>
          </address>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink
              href={business.location.directionsUrl}
              variant="light"
              className="rounded-full"
              icon={<ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />}
            >
              Get directions
            </ButtonLink>
            <EnquiryButton request={{ kind: "visit" }} variant="outline-light" className="glass-dark rounded-full" icon={<WhatsAppIcon className="size-4" />}>
              Plan a visit on WhatsApp
            </EnquiryButton>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="glass-dark rounded-3xl p-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink-soft">
              {/* Toned to the palette; the pin and streets stay readable */}
              <iframe
                title={`Map showing ${business.name}`}
                src={`https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 size-full border-0 [filter:grayscale(1)_sepia(0.25)_contrast(1.05)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
