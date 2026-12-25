import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";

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
      <div className="relative hidden aspect-[4/5] lg:col-span-5 lg:col-start-8 lg:block">
        <Photo name="texCement" sizes="40vw" />
      </div>
    </section>
  );
}
