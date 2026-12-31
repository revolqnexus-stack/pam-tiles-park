import Link from "next/link";
import { business } from "@/data/business";
import { Wordmark } from "./wordmark";

/** Static header shown for a moment on fully dynamic routes, before the interactive header streams in. */
export function HeaderFallback() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ivory/95 text-graphite">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center px-6 md:h-20 lg:px-12">
        <Link href="/" className="py-2" aria-label={`${business.name}, home`}>
          <Wordmark />
        </Link>
      </div>
      {/* Same height as the category row, so nothing jumps when it streams in */}
      <div aria-hidden className="h-14" />
    </header>
  );
}
