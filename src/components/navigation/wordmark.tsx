/**
 * Text wordmark. "Sri Sudhakar" is set in the editorial serif so it reads as
 * a business name; "Tiles Studio" sits beneath as a tracked label of roughly
 * the same width, so the two lines read as one name: Sri Sudhakar Tiles Studio.
 * Colour is inherited; `muted` sets the label tone.
 */
export function Wordmark({ muted = "text-ink-soft", className = "" }: { muted?: string; className?: string }) {
  return (
    <span className={`flex flex-col leading-none ${className}`}>
      <span className="font-serif text-2xl leading-none font-normal whitespace-nowrap">Sri Sudhakar</span>
      <span className={`mt-1 font-mono text-xs leading-none font-medium tracking-[0.34em] whitespace-nowrap ${muted}`}>
        TILES STUDIO
      </span>
    </span>
  );
}
