"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { business } from "@/data/business";
import { enquiryFormSchema, type EnquiryFormValues } from "@/lib/validation/enquiry";
import { buildMessage, whatsappUrl, type EnquiryKind } from "@/lib/whatsapp/messages";
import { Button, buttonClass } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import type { EnquiryRequest } from "./enquiry-provider";
import { WhatsAppIcon } from "./whatsapp-icon";
import { Field, inputClass } from "@/components/forms/field";

const TITLES: Record<EnquiryKind, { title: string; description: string }> = {
  general: { title: "General enquiry", description: "Ask us anything about tiles, sizes, finishes or your project." },
  product: { title: "Interested in this surface?", description: "We will reply on WhatsApp with details and availability." },
  visit: { title: "Plan a showroom visit", description: "Tell us when you would like to come and what you are looking for." },
  bulk: { title: "Bulk or commercial enquiry", description: "For builders, contractors, architects and commercial projects." },
  quotation: { title: "Request a quotation", description: "Share your details and we will send pricing on WhatsApp." },
  price: { title: "Ask the price", description: "We reply on WhatsApp with the current rate and stock." },
};

const VISIT_DAYS = ["Today", "Tomorrow", "This weekend", "Next week", "Not sure yet"];
const LOOKING_FOR = ["Floor tiles", "Wall tiles", "Bathroom", "Kitchen", "Sanitaryware", "Outdoor or elevation", "Not sure yet"];

type Step = "choose" | "details" | "review";

export function EnquiryDialog({ request, onClose }: { request: EnquiryRequest | null; onClose: () => void }) {
  const open = request !== null;
  const [kind, setKind] = useState<EnquiryKind | null>(request?.kind ?? null);
  const [step, setStep] = useState<Step>(request?.kind ? "details" : "choose");
  const [values, setValues] = useState<EnquiryFormValues | null>(null);

  const form = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: { name: "", phone: "", locality: "", preferredDate: "", projectType: "", approximateArea: "", message: "" },
    mode: "onTouched",
  });
  const { register, handleSubmit, formState } = form;
  const { errors } = formState;

  const message = useMemo(() => {
    if (!kind) return "";
    return buildMessage({
      kind,
      businessName: business.name,
      product: request?.product,
      products: request?.products,
      quantity: request?.quantity,
      roomType: request?.roomType,
      ...(values ?? {}),
    });
  }, [kind, request, values]);

  const href = whatsappUrl(business.phone.whatsapp, message);

  const logEnquiry = () => {
    if (!kind) return;
    try {
      const payload = JSON.stringify({ kind, productSlug: request?.productSlug, summary: message, ...(values ?? { name: "Not provided" }) });
      navigator.sendBeacon?.("/api/enquiries", new Blob([payload], { type: "application/json" }));
    } catch {
      // Logging is best effort and never blocks the WhatsApp hand off.
    }
  };

  const meta = kind ? TITLES[kind] : { title: "How can we help?", description: "Choose the kind of enquiry. Every option opens WhatsApp with a message ready to send." };

  return (
    <Sheet open={open} onClose={onClose} title={step === "review" ? "Review your message" : meta.title} description={step === "review" ? "WhatsApp opens with this message ready. Nothing is sent until you press send." : meta.description}>
      {step === "choose" && (
        <ul className="divide-y divide-line border-y border-line">
          {(
            [
              { k: "general", label: "General enquiry", hint: "Questions about tiles or your project" },
              { k: "visit", label: "Showroom visit", hint: "Plan a time to see surfaces in person" },
              { k: "bulk", label: "Bulk or commercial", hint: "Builders, contractors and large projects" },
            ] as const
          ).map((o) => (
            <li key={o.k}>
              <button
                type="button"
                onClick={() => {
                  setKind(o.k);
                  setStep("details");
                }}
                className="group flex w-full items-center justify-between gap-6 py-4 text-left transition-colors duration-300 ease-soft hover:text-olive"
              >
                <span>
                  <span className="title-3 block">{o.label}</span>
                  <span className="body-6 text-ink-soft">{o.hint}</span>
                </span>
                <ArrowRight aria-hidden className="size-4 shrink-0 transition-transform duration-500 ease-soft group-hover:translate-x-1" strokeWidth={1.5} />
              </button>
            </li>
          ))}
          <li>
            <Link href="/collections" onClick={onClose} className="group flex items-center justify-between gap-6 py-4 transition-colors duration-300 ease-soft hover:text-olive">
              <span>
                <span className="title-3 block">Product enquiry</span>
                <span className="body-6 text-ink-soft">Pick a surface in the collections, then tap enquire</span>
              </span>
              <ArrowRight aria-hidden className="size-4 shrink-0 transition-transform duration-500 ease-soft group-hover:translate-x-1" strokeWidth={1.5} />
            </Link>
          </li>
          <li>
            <Link href="/tile-calculator" onClick={onClose} className="group flex items-center justify-between gap-6 py-4 transition-colors duration-300 ease-soft hover:text-olive">
              <span>
                <span className="title-3 block">Tile quantity quotation</span>
                <span className="body-6 text-ink-soft">Estimate tiles for your room, then request a quote</span>
              </span>
              <ArrowRight aria-hidden className="size-4 shrink-0 transition-transform duration-500 ease-soft group-hover:translate-x-1" strokeWidth={1.5} />
            </Link>
          </li>
        </ul>
      )}

      {step === "details" && kind && (
        <form
          noValidate
          onSubmit={handleSubmit((v) => {
            setValues(v);
            setStep("review");
          })}
          className="flex flex-col gap-6"
        >
          {(request?.product || request?.quantity || request?.products?.length) && (
            <div className="bg-ivory px-4 py-4">
              <p className="caption-3 uppercase tracking-[0.14em] text-ink-soft">Included in your message</p>
              {request.product && (
                <p className="title-3 mt-2">
                  {request.product.name}
                  <span className="body-6 block text-ink-soft">
                    {request.product.category} · {request.product.finish}
                    {request.product.size ? ` · ${request.product.size}` : ""}
                  </span>
                </p>
              )}
              {request.products && request.products.length > 0 && (
                <p className="title-3 mt-2">{request.products.length} saved surfaces</p>
              )}
              {request.quantity && (
                <p className="body-6 mt-2 text-ink-soft">
                  {request.quantity.roomArea} · {request.quantity.tileSize} · about {request.quantity.estimatedTiles} tiles
                </p>
              )}
            </div>
          )}

          <Field label="Your name" error={errors.name?.message} required>
            {(id, describedBy) => <input id={id} aria-describedby={describedBy} autoComplete="name" className={inputClass(!!errors.name)} {...register("name")} />}
          </Field>

          <Field label="Mobile number" hint="Optional. Helps us call back if WhatsApp is not convenient." error={errors.phone?.message}>
            {(id, describedBy) => <input id={id} aria-describedby={describedBy} type="tel" inputMode="tel" autoComplete="tel" className={inputClass(!!errors.phone)} {...register("phone")} />}
          </Field>

          {kind === "visit" && (
            <>
              <Field label="When would you like to visit?" error={errors.preferredDate?.message}>
                {(id, describedBy) => (
                  <select id={id} aria-describedby={describedBy} className={inputClass(false)} {...register("preferredDate")}>
                    <option value="">Choose a day</option>
                    {VISIT_DAYS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="What are you looking for?" error={errors.projectType?.message}>
                {(id, describedBy) => (
                  <select id={id} aria-describedby={describedBy} className={inputClass(false)} {...register("projectType")}>
                    <option value="">Choose one</option>
                    {LOOKING_FOR.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                )}
              </Field>
            </>
          )}

          {kind === "bulk" && (
            <>
              <Field label="Project" hint="For example: apartment block, clinic, showroom" error={errors.projectType?.message}>
                {(id, describedBy) => <input id={id} aria-describedby={describedBy} className={inputClass(!!errors.projectType)} {...register("projectType")} />}
              </Field>
              <Field label="Approximate area" hint="For example: 4,500 sq ft" error={errors.approximateArea?.message}>
                {(id, describedBy) => <input id={id} aria-describedby={describedBy} className={inputClass(!!errors.approximateArea)} {...register("approximateArea")} />}
              </Field>
            </>
          )}

          {(kind === "general" || kind === "bulk" || kind === "quotation") && (
            <Field label="Your area or town" hint="Optional" error={errors.locality?.message}>
              {(id, describedBy) => <input id={id} aria-describedby={describedBy} autoComplete="address-level2" className={inputClass(!!errors.locality)} {...register("locality")} />}
            </Field>
          )}

          <Field label="Message" hint="Optional" error={errors.message?.message}>
            {(id, describedBy) => <textarea id={id} aria-describedby={describedBy} rows={3} className={`${inputClass(!!errors.message)} resize-y`} {...register("message")} />}
          </Field>

          <div className="flex flex-col gap-4 pt-2">
            <Button type="submit" icon={<ArrowRight aria-hidden className="size-4" strokeWidth={1.5} />}>
              Review message
            </Button>
            <div className="flex items-center justify-between gap-4">
              {!request?.kind ? (
                <button type="button" onClick={() => setStep("choose")} className="inline-flex min-h-11 items-center gap-2 body-5 text-ink-soft hover:text-graphite">
                  <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} /> Other enquiry types
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => {
                  setValues(null);
                  setStep("review");
                }}
                className="min-h-11 body-5 text-ink-soft underline decoration-line underline-offset-4 hover:text-graphite"
              >
                Skip details
              </button>
            </div>
          </div>
        </form>
      )}

      {step === "review" && kind && (
        <div className="flex flex-col gap-6">
          <pre className="whitespace-pre-wrap break-words bg-ivory px-4 py-4 font-sans body-6 text-graphite">{message}</pre>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              logEnquiry();
              onClose();
            }}
            className={buttonClass("olive")}
          >
            <WhatsAppIcon className="size-4" /> Open WhatsApp
          </a>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button type="button" onClick={() => setStep("details")} className="inline-flex min-h-11 items-center gap-2 body-5 text-ink-soft hover:text-graphite">
              <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} /> Edit details
            </button>
            <a href={`tel:${business.phone.tel}`} className="inline-flex min-h-11 items-center gap-2 body-5 text-ink-soft hover:text-graphite">
              <Phone aria-hidden className="size-4" strokeWidth={1.5} /> Call {business.phone.display}
            </a>
          </div>
        </div>
      )}
    </Sheet>
  );
}
