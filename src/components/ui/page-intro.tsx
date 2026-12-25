import type { ReactNode } from "react";
import { Reveal } from "./reveal";

/** Opening block for inner pages, sized to sit under the fixed header. */
export function PageIntro({
  eyebrow,
  title,
  intro,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <header className="mx-auto max-w-[90rem] px-6 pt-32 pb-16 md:pt-40 lg:px-12">
      <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow text-olive">{eyebrow}</p>
          <h1 className="heading-1 mt-6 max-w-4xl text-graphite md:text-6xl lg:text-7xl">{title}</h1>
        </div>
        {(intro || aside) && (
          <div className="flex flex-col gap-6 lg:col-span-4">
            {intro && <p className="body-3 max-w-md text-ink-soft">{intro}</p>}
            {aside}
          </div>
        )}
      </Reveal>
    </header>
  );
}
