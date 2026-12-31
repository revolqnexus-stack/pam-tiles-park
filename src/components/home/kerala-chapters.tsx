import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { Rail } from "@/components/ui/rail";
import { chapters } from "@/data/kerala";

/** Homepage rail into the Kerala Homes chapters. Illustrative photography. */
export function KeralaChapters() {
  return (
    <Rail
      id="kerala-title"
      className="bg-ivory"
      eyebrow="Kerala Homes"
      title={
        <>
          The Kerala house, <em>old and new.</em>
        </>
      }
      intro="Courtyards, verandas, red floors and laterite walls, and the surfaces that suit them. Illustrative photography, not PAM projects."
      viewAll={{ href: "/kerala", label: "Read all" }}
      label="Kerala Homes chapters"
      slideClass="basis-[72%] sm:basis-[42%] md:basis-1/3 lg:basis-1/4"
    >
      {chapters.map((c) => (
        <Link key={c.id} href={`/kerala#${c.id}`} className="group flex flex-col">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone ring-1 ring-line/70">
            <Photo
              name={c.cover}
              alt=""
              sizes="(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 70vw"
              className="transition-transform duration-[1400ms] ease-soft group-hover:scale-105"
            />
            <span className="glass pointer-events-none absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 caption-4 font-mono text-graphite">
              {c.number}
            </span>
          </div>
          <h3 className="title-3 mt-4 transition-colors duration-300 ease-soft group-hover:text-olive">{c.eyebrow}</h3>
          <p className="caption-5 mt-1 text-balance text-ink-soft">
            {c.title} {c.titleEm}
          </p>
        </Link>
      ))}
    </Rail>
  );
}
