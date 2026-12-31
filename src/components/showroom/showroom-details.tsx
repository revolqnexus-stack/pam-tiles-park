import { ArrowUpRight } from "lucide-react";
import { EnquiryButton } from "@/components/enquiry/enquiry-button";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { ButtonLink } from "@/components/ui/button";
import { PendingNote } from "@/components/ui/badges";
import { business } from "@/data/business";
import { CopyAddress } from "./copy-address";

/**
 * Address, contact and hours, in the order a visitor needs them:
 * where it is and how to get there, how to reach someone, when it is open.
 */
export function ShowroomDetails({ tone = "light" }: { tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  const muted = dark ? "text-chalk/70" : "text-ink-soft";
  const label = `eyebrow ${dark ? "text-stone" : "text-ink-soft"}`;
  const line = dark ? "border-chalk/20" : "border-line";
  const { address } = business;
  const fullAddress = `${business.name}, ${address.line1}, ${address.city}, ${address.district}, ${address.state} ${address.postalCode}, ${address.country}`;

  return (
    <div className="flex flex-col">
      {/* Where */}
      <div className={`border-t py-6 ${line}`}>
        <p className={label}>Address</p>
        <address className="mt-3 not-italic">
          <span className="heading-3 block">
            {address.line1}, {address.city}
          </span>
          <span className={`body-6 mt-1 block ${muted}`}>
            {business.name} · {address.state}, {address.country}
          </span>
        </address>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <ButtonLink
            href={business.location.directionsUrl}
            variant={dark ? "light" : "solid"}
            icon={<ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />}
          >
            Get directions
          </ButtonLink>
          <CopyAddress text={fullAddress} />
        </div>
      </div>

      {/* Contact */}
      <div className={`grid gap-6 border-t py-6 sm:grid-cols-2 ${line}`}>
        <div>
          <p className={label}>Call</p>
          <a href={`tel:${business.phone.tel}`} className="link-line title-1 mt-3 tabular-nums">
            {business.phone.display}
          </a>
          {business.phoneAlt && (
            <a href={`tel:${business.phoneAlt.tel}`} className="link-line title-3 mt-2 block w-fit tabular-nums">
              {business.phoneAlt.display}
            </a>
          )}
          {business.landline && (
            <p className={`caption-5 mt-1 ${muted}`}>
              Landline{" "}
              <a href={`tel:${business.landline.tel}`} className="link-line tabular-nums">
                {business.landline.display}
              </a>
            </p>
          )}
          {business.email && (
            <a href={`mailto:${business.email}`} className={`link-line caption-5 mt-1 inline-block break-all ${muted}`}>
              {business.email}
            </a>
          )}
          {!business.phone.verified && (
            <PendingNote className={`mt-3 ${dark ? "!text-chalk/60" : ""}`}>Numbers from public listings, pending confirmation.</PendingNote>
          )}
        </div>
        <div>
          <p className={label}>WhatsApp</p>
          <EnquiryButton
            request={{ kind: "visit" }}
            variant={dark ? "outline-light" : "outline"}
            className="mt-3"
            icon={<WhatsAppIcon className="size-4" />}
          >
            Plan a visit
          </EnquiryButton>
          <p className={`caption-5 mt-2 ${muted}`}>You review the message before it is sent.</p>
        </div>
      </div>

      {/* When */}
      <div className={`border-t border-b py-6 ${line}`}>
        <p className={label}>Opening hours</p>
        {business.hours.schedule.length > 0 && (
          <ul className="body-3 mt-3 flex flex-col gap-2">
            {business.hours.schedule.map((h) => (
              <li key={h.days} className="flex flex-wrap justify-between gap-x-6">
                <span>{h.days}</span>
                <span className={`tabular-nums ${muted}`}>
                  {h.open} to {h.close}
                </span>
              </li>
            ))}
          </ul>
        )}
        {!business.hours.verified && (
          <PendingNote className={`mt-4 ${dark ? "!text-chalk/60" : ""}`}>
            {business.hours.note}
          </PendingNote>
        )}
      </div>
    </div>
  );
}
