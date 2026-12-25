import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { EnquiryButton } from "@/components/enquiry/enquiry-button";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { ButtonLink } from "@/components/ui/button";
import { PendingNote } from "@/components/ui/badges";
import { business } from "@/data/business";

/** Address, phone, hours and the three key actions. */
export function ShowroomDetails({ tone = "light" }: { tone?: "light" | "dark" }) {
  const muted = tone === "dark" ? "text-chalk/70" : "text-ink-soft";
  const line = tone === "dark" ? "border-chalk/20" : "border-line";
  return (
    <div className="flex flex-col">
      <dl className={`border-t ${line}`}>
        <div className={`grid grid-cols-[2rem_1fr] gap-4 border-b py-6 ${line}`}>
          <dt>
            <MapPin aria-hidden className="mt-0.5 size-5" strokeWidth={1.5} />
            <span className="sr-only">Address</span>
          </dt>
          <dd>
            <address className="not-italic body-3">
              {business.name}
              <br />
              {business.address.line1}, {business.address.city}
              <br />
              {business.address.state}, {business.address.country}
            </address>
          </dd>
        </div>
        <div className={`grid grid-cols-[2rem_1fr] gap-4 border-b py-6 ${line}`}>
          <dt>
            <Phone aria-hidden className="mt-0.5 size-5" strokeWidth={1.5} />
            <span className="sr-only">Phone</span>
          </dt>
          <dd>
            <a href={`tel:${business.phone.tel}`} className="link-line body-3">
              {business.phone.display}
            </a>
          </dd>
        </div>
        <div className={`grid grid-cols-[2rem_1fr] gap-4 border-b py-6 ${line}`}>
          <dt>
            <Clock aria-hidden className="mt-0.5 size-5" strokeWidth={1.5} />
            <span className="sr-only">Opening hours</span>
          </dt>
          <dd>
            <ul className="flex flex-col gap-2 body-3">
              {business.hours.schedule.map((h) => (
                <li key={h.days} className="flex flex-wrap justify-between gap-x-6">
                  <span>{h.days}</span>
                  <span className={muted}>
                    {h.open} to {h.close}
                  </span>
                </li>
              ))}
            </ul>
            {!business.hours.verified && (
              <PendingNote className={`mt-4 ${tone === "dark" ? "!text-chalk/60" : ""}`}>
                {business.hours.note} Please call ahead on holidays.
              </PendingNote>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
        <ButtonLink
          href={business.location.directionsUrl}
          variant={tone === "dark" ? "light" : "solid"}
          icon={<ArrowUpRight aria-hidden className="size-4" strokeWidth={1.5} />}
        >
          Get directions
        </ButtonLink>
        <EnquiryButton
          request={{ kind: "visit" }}
          variant={tone === "dark" ? "outline-light" : "outline"}
          icon={<WhatsAppIcon className="size-4" />}
        >
          Plan a visit on WhatsApp
        </EnquiryButton>
      </div>
    </div>
  );
}
