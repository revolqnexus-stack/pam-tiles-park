import type { ReactNode } from "react";

export function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-6 pt-32 pb-24 md:pt-40">
      <p className="eyebrow text-olive">{eyebrow}</p>
      <h1 className="heading-1 mt-6">{title}</h1>
      <p className="caption-5 mt-4 text-ink-soft">Last updated {updated}. Draft for review by the owner.</p>
      <div className="legal mt-12 flex flex-col gap-6 body-3 text-graphite">
        {children}
      </div>
    </article>
  );
}
