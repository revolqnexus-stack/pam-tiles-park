import type { Metadata } from "next";
import { Suspense } from "react";
import { SanitarywareBrowser } from "@/components/sanitaryware/sanitaryware-browser";
import { PageIntro } from "@/components/ui/page-intro";
import { siteUrl } from "@/lib/format";
import { sanitarywareBrand } from "@/lib/sanitaryware";
import { getFittings } from "@/lib/sanitaryware-data";

export const metadata: Metadata = {
  title: "Sanitaryware",
  description: `${sanitarywareBrand} basins, WCs, faucets, showers, enclosures, bathtubs, whirlpools, spas and steam. Search by name or code and ask the price on WhatsApp.`,
  alternates: { canonical: "/sanitaryware" },
};

export default async function SanitarywarePage() {
  const fittings = await getFittings();
  return (
    <>
      <PageIntro
        eyebrow={`Sanitaryware · ${sanitarywareBrand}`}
        title={
          <>
            The whole bathroom, <em>under one roof.</em>
          </>
        }
        intro={`${fittings.length} pieces, from basin mixers to steam rooms. Find the code, tap Ask price and we reply on WhatsApp with today's rate and stock. This is a reference catalogue from the ${sanitarywareBrand} customer guide; ask which brands your nearest branch carries.`}
      />
      <section aria-label="Sanitaryware catalogue" className="mx-auto max-w-[90rem] px-6 pb-24 lg:px-12">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-stone/40" />}>
          <SanitarywareBrowser items={fittings} siteUrl={siteUrl()} />
        </Suspense>
      </section>
    </>
  );
}
