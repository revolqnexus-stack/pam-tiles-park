import { Bath, Calculator, MessageCircle, Store } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

/** Reasons that are true of the business today. No invented numbers. */
const reasons = [
  {
    icon: Bath,
    title: "Tiles and sanitaryware in one place",
    body: "Floors, walls and the complete Jaquar bathroom range, so the tile and the basin are chosen together.",
  },
  {
    icon: Store,
    title: "See it before you buy",
    body: "Judge colour and sheen in daylight at the showroom in Srinivasa Nagar, or preview it first in the planner.",
  },
  {
    icon: MessageCircle,
    title: "Quick answers on WhatsApp",
    body: "Send a code or a photo and ask for the price and stock. No forms, no waiting for a call back.",
  },
  {
    icon: Calculator,
    title: "Quantities worked out",
    body: "Room size in, tile count out, with wastage. We confirm the box count before you order.",
  },
];

export function WhyUs() {
  return (
    <section aria-labelledby="why-title" className="bg-ivory">
      <div className="mx-auto max-w-[90rem] px-6 py-20 md:py-24 lg:px-12">
        <SectionHeading
          eyebrow="Why choose us"
          title={
            <span id="why-title">
              A showroom that makes <em>choosing easy.</em>
            </span>
          }
        />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:grid-cols-4 lg:gap-6">
          {reasons.map((r, i) => (
            <Reveal as="li" key={r.title} delay={i * 0.06} className="flex flex-col gap-4 rounded-3xl bg-chalk p-6 ring-1 ring-line/70 md:p-8">
              <span className="grid size-12 place-items-center rounded-full bg-stone/50 text-olive">
                <r.icon aria-hidden className="size-5" strokeWidth={1.5} />
              </span>
              <h3 className="heading-5 text-balance">{r.title}</h3>
              <p className="body-6 text-ink-soft text-pretty">{r.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
