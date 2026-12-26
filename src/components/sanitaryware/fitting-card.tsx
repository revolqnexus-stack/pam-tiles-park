import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/enquiry/whatsapp-icon";
import { fittingCategoryName, fittingTitle, sanitarywareBrand, type Fitting } from "@/lib/sanitaryware";
import { fittingPriceUrl } from "@/lib/whatsapp";

type Props = { fitting: Fitting; priority?: boolean; siteUrl?: string };

/**
 * Sanitaryware card: product on white (or its room photo), name, code and a
 * direct "Ask price" WhatsApp link. Prices are never shown on the site.
 */
export function FittingCard({ fitting, priority, siteUrl }: Props) {
  const img = fitting.images[0];
  const title = fittingTitle(fitting);
  const category = fittingCategoryName(fitting.category);
  const size = fitting.specs.find((s) => s.label === "Size")?.value;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-chalk ring-1 ring-line/70 transition-shadow duration-500 ease-soft hover:shadow-[0_24px_48px_-32px_rgb(37_37_34/0.45)]">
      <div className={`relative aspect-square overflow-hidden ${img.kind === "photo" ? "bg-stone" : "bg-white"}`}>
        <Image
          src={img.src}
          alt={`${sanitarywareBrand} ${title}, ${category.toLowerCase()}`}
          width={img.w}
          height={img.h}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 46vw"
          className={`absolute inset-0 size-full transition-transform duration-700 ease-soft group-hover:scale-[1.04] ${
            img.kind === "photo" ? "object-cover" : "object-contain p-4"
          }`}
        />
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-chalk/85 px-2.5 py-1 backdrop-blur-md caption-4 uppercase tracking-[0.14em] text-graphite">
          {sanitarywareBrand}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="caption-4 uppercase tracking-[0.14em] text-ink-soft">{fitting.series ?? category}</p>
        <h3 className="title-3 mt-1 line-clamp-2 text-graphite text-balance">
          <Link
            href={`/sanitaryware/${fitting.slug}`}
            className="transition-colors duration-300 ease-soft after:absolute after:inset-0 after:content-[''] group-hover:text-olive"
          >
            {fitting.series && title.startsWith(fitting.series) ? title.slice(fitting.series.length).trim() : title}
          </Link>
        </h3>
        <p className="caption-5 mt-2 font-mono tracking-wide text-ink-soft tabular-nums">{fitting.code}</p>
        {size && <p className="caption-5 mt-0.5 text-ink-soft tabular-nums">{size}</p>}
        <div className="mt-auto pt-4">
        <a
          href={fittingPriceUrl({ ...fitting, category }, sanitarywareBrand, siteUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-full border border-graphite/30 px-4 button-xsm uppercase tracking-[0.14em] text-graphite transition-colors duration-300 ease-soft hover:border-olive hover:bg-olive hover:text-chalk active:scale-[0.98]"
        >
          <WhatsAppIcon className="size-3.5" />
          Ask price
        </a>
        </div>
      </div>
    </article>
  );
}
