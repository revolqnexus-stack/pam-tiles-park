"use client";

import { MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { business } from "@/data/business";
import { ArcGallery, type ArcItem } from "./arc-gallery";
import { TileIntro } from "./tile-intro";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { EASE } from "@/components/ui/reveal";

/** The gallery replaces the category row on the homepage. Order sets the loop. */
const galleryItems: ArcItem[] = [
  {
    name: "Marble look",
    href: "/collections?category=marble-look",
    image: "arcMarbleFloor",
    swatch: "texCalacatta",
  },
  {
    name: "Wood look",
    href: "/collections?category=wood-look",
    image: "arcWoodFloor",
    swatch: "texOakHerringbone",
  },
  {
    name: "Bathroom tiles",
    href: "/collections?space=bathrooms",
    image: "arcChevronBath",
    swatch: "texStatuario",
  },
  {
    name: "Sanitaryware",
    href: "/sanitaryware",
    image: "arcTubSuite",
    tag: "Bathroom",
  },
  {
    name: "Outdoor & parking",
    href: "/collections?space=outdoor",
    image: "arcPaving",
    swatch: "texCement",
  },
  {
    name: "Large format",
    href: "/collections?category=large-format",
    image: "arcDarkSlab",
    swatch: "texSlate",
  },
  {
    name: "Kitchen tiles",
    href: "/collections?space=kitchens",
    image: "arcKitchen",
    swatch: "texArabescato",
  },
  {
    name: "Stone look",
    href: "/collections?category=stone-look",
    image: "arcStoneCladding",
    swatch: "texSandStone",
  },
  {
    name: "Wall tiles",
    href: "/collections?surface=wall",
    image: "arcMarbleWall",
    swatch: "texBiancoSlab",
  },
  {
    name: "Bath fittings",
    href: "/sanitaryware",
    image: "arcFaucet",
    tag: "Fittings",
  },
  {
    name: "Commercial",
    href: "/collections?space=commercial",
    image: "arcSalon",
    swatch: "texMarbleGrey",
  },
  {
    name: "Floor tiles",
    href: "/collections?surface=floor",
    image: "heritageCheckerHall",
    swatch: "texBasalt",
  },
];

/**
 * Homepage hero, one screen: the slim glass header floats above, the name,
 * headline and two actions sit centred in the upper middle, and a curved
 * gallery of categories fills the lower part. The background is a single
 * darkened stone close up, kept quiet so the cards lead.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, ease: EASE, delay },
  });

  return (
    <section
      aria-labelledby="hero-title"
      className="on-dark relative isolate flex h-[100svh] min-h-[40rem] flex-col overflow-hidden bg-graphite text-chalk"
    >
      <div className="absolute inset-0 -z-10">
        <Photo
          name="heritageVeranda"
          priority
          sizes="100vw"
          className="scale-110 blur-[2px]"
        />
      </div>
      {/* Flat overlay for calm and contrast; no gradient */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-graphite/70" />
      <TileIntro />

      <div className="flex flex-col items-center px-5 text-center max-md:pt-[clamp(8.75rem,18svh,10rem)] md:flex-1 md:justify-center md:px-6 md:pt-36">
        <motion.p {...rise(0.15)} className="eyebrow text-chalk/75">
          {business.name}
        </motion.p>
        <motion.h1
          {...rise(0.3)}
          id="hero-title"
          className="display-1 mt-4 text-balance max-md:mt-3 max-md:text-[clamp(2.625rem,12.6vw,3.25rem)] max-md:leading-[1.02] md:mt-5"
        >
          Every surface. <em className="max-md:block">Every space.</em>
        </motion.h1>
        <motion.p
          {...rise(0.45)}
          className="body-3 mt-4 max-w-[520px] text-pretty text-chalk/80 max-md:mt-3 max-md:max-w-[19.5rem] max-md:text-sm max-md:leading-6 md:mt-5"
        >
          Tiles, sanitaryware and bath fittings for homes across central
          Kerala.
        </motion.p>
        <motion.div
          {...rise(0.6)}
          className="mt-6 flex flex-wrap items-center justify-center gap-3 max-md:mt-5 max-md:w-full max-md:max-w-[20rem] max-md:flex-col max-md:gap-2 md:mt-8"
        >
          <ButtonLink
            href="/collections"
            variant="light"
            className="rounded-full max-md:w-full max-md:justify-center"
            icon={
              <span
                aria-hidden
                className="transition-transform duration-500 ease-soft group-hover/btn:translate-x-1"
              >
                →
              </span>
            }
          >
            Explore collections
          </ButtonLink>
          <Link
            href="/showroom"
            className="glass-dark group/sr inline-flex min-h-11 items-center gap-3 rounded-full py-2 pr-5 pl-4 text-left max-md:w-full max-md:justify-center max-md:py-1.5 text-chalk transition-[color,transform] duration-300 ease-soft hover:text-stone active:scale-[0.98]"
          >
            <MapPin
              aria-hidden
              className="size-4 shrink-0 opacity-75"
              strokeWidth={1.5}
            />
            <span className="flex flex-col gap-0.5">
              <span className="button-sm uppercase tracking-[0.14em]">
                Visit the showroom
              </span>
              <span className="caption-5 text-chalk/70">
                {business.address.line1}, {business.address.city}
              </span>
            </span>
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 48 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.5 }}
        className="max-md:flex max-md:min-h-0 max-md:flex-1 max-md:flex-col max-md:justify-center max-md:pt-4 max-md:pb-6 md:h-[44svh] md:min-h-64 md:shrink-0 md:pb-4"
      >
        <ArcGallery items={galleryItems} label="Shop by category" />
      </motion.div>
    </section>
  );
}
