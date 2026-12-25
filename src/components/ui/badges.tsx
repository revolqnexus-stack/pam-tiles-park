import { Info } from "lucide-react";

/** Marks illustrative content so it is never mistaken for verified stock. */
export function SampleBadge({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const styles =
    tone === "dark" ? "bg-graphite/80 text-chalk backdrop-blur-sm" : "bg-chalk/90 text-graphite backdrop-blur-sm";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 caption-4 uppercase tracking-[0.14em] ${styles} ${className}`}
      title="Illustrative sample. Not verified showroom inventory."
    >
      <span aria-hidden className="size-1.5 rounded-full bg-bronze" />
      Sample
      <span className="sr-only">: illustrative product, not verified showroom stock</span>
    </span>
  );
}

export function PendingNote({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`flex items-start gap-2 caption-5 text-ink-soft ${className}`}>
      <Info aria-hidden className="mt-0.5 size-3 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
