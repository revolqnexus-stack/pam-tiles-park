import type { ReactNode } from "react";
import { Reveal } from "./reveal";

type Props = {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
};

/** Editorial section header: label, serif heading, optional intro and action. */
export function SectionHeading({ eyebrow, title, intro, action, className = "", as = "h2" }: Props) {
  const H = as;
  return (
    <Reveal className={`grid gap-6 md:grid-cols-12 md:items-end ${className}`}>
      <div className="md:col-span-7">
        <p className="eyebrow section-no text-olive">{eyebrow}</p>
        <H className={`${as === "h1" ? "heading-1" : "heading-2"} mt-4 text-graphite`}>{title}</H>
      </div>
      {(intro || action) && (
        <div className="flex flex-col gap-6 md:col-span-4 md:col-start-9 md:items-start">
          {intro && <p className="body-3 max-w-md text-ink-soft">{intro}</p>}
          {action}
        </div>
      )}
    </Reveal>
  );
}
