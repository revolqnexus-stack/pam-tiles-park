import Image from "next/image";
import { business } from "@/data/business";

/**
 * Brand lockup: the diamond mark beside a live text wordmark. The text stays
 * as type (not the logo PNG) so it inherits colour on light and dark headers.
 * The name ("PAM") is set in the editorial serif; "Tiles Park" sits beneath as
 * a tracked label. `muted` sets the label tone.
 */
export function Wordmark({ muted = "text-ink-soft", className = "" }: { muted?: string; className?: string }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <Image
        src="/logo/mark-128.png"
        alt=""
        width={128}
        height={128}
        priority
        className="size-9 shrink-0 drop-shadow-[0_2px_6px_rgb(0_0_0/0.18)] transition-transform duration-500 ease-soft group-hover/logo:rotate-[8deg] md:size-10"
      />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-2xl leading-none font-normal whitespace-nowrap">{business.wordmark.primary}</span>
        <span className={`mt-1 font-mono text-xs leading-none font-medium tracking-[0.34em] whitespace-nowrap ${muted}`}>
          {business.wordmark.secondary}
        </span>
      </span>
    </span>
  );
}
