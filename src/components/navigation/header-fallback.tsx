import Link from "next/link";

/** Static header shown for a moment on fully dynamic routes, before the interactive header streams in. */
export function HeaderFallback() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ivory/95 text-graphite">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center px-6 md:h-20 lg:px-12">
        <Link href="/" className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-[0.32em]">SRI SUDHAKAR</span>
          <span className="mt-1 text-xs font-medium tracking-[0.18em] text-ink-soft">TILES STUDIO · PRODDATUR</span>
        </Link>
      </div>
    </header>
  );
}
