/** Layout shaped placeholder while the catalogue hydrates. */
export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-12 lg:grid-cols-12" aria-hidden>
      <div className="hidden flex-col gap-4 lg:col-span-3 lg:flex">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-4 w-3/4 animate-pulse bg-stone/60" />
        ))}
      </div>
      <div className="lg:col-span-9">
        <div className="h-11 animate-pulse bg-stone/40" />
        <ul className="mt-12 grid gap-x-6 gap-y-16 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: count }).map((_, i) => (
            <li key={i}>
              <div className="aspect-[4/5] animate-pulse bg-stone/60" />
              <div className="mt-6 h-3 w-1/3 animate-pulse bg-stone/60" />
              <div className="mt-4 h-6 w-2/3 animate-pulse bg-stone/60" />
              <div className="mt-4 h-3 w-1/2 animate-pulse bg-stone/60" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
