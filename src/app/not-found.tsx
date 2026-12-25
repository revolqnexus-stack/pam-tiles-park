import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { imageUrl } from "@/data/images";

export default function NotFound() {
  return (
    <section className="mx-auto grid min-h-dvh max-w-[90rem] items-center gap-12 px-6 pt-32 pb-24 lg:grid-cols-12 lg:px-12">
      <div className="lg:col-span-6">
        <p className="eyebrow text-olive">Error 404</p>
        <h1 className="heading-1 mt-6 md:text-6xl lg:text-7xl">This floor has not been laid yet.</h1>
        <p className="body-1 mt-6 max-w-md text-ink-soft">The page you were looking for has moved or does not exist. These are good places to continue.</p>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row">
          <ButtonLink href="/collections">Explore collections</ButtonLink>
          <ButtonLink href="/" variant="outline">
            Back to home
          </ButtonLink>
        </div>
        <ul className="mt-12 flex flex-wrap gap-6 body-5">
          {[
            ["/inspiration", "Inspiration"],
            ["/showroom", "Visit the showroom"],
            ["/tile-calculator", "Tile calculator"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="link-line inline-flex min-h-11 items-center">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {/* One slab cut into tiles, with the tile for this page still missing */}
      <div aria-hidden className="grid aspect-[4/5] grid-cols-4 grid-rows-5 gap-1 lg:col-span-5 lg:col-start-8">
        {Array.from({ length: 20 }, (_, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          if (i === 13) {
            return (
              <div key={i} className="grid place-items-center border border-dashed border-taupe">
                <span className="caption-4 uppercase tracking-[0.14em] text-ink-soft">404</span>
              </div>
            );
          }
          return (
            <div
              key={i}
              className="bg-stone"
              style={{
                backgroundImage: `url("${imageUrl("texCalacatta", 900)}")`,
                backgroundSize: "400% 500%",
                backgroundPosition: `${(col / 3) * 100}% ${(row / 4) * 100}%`,
              }}
            />
          );
        })}
      </div>
    </section>
  );
}
