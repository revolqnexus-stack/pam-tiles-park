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
  { name: "Marble look", href: "/collections?category=marble-look", image: "kitchenMarble" },
  { name: "Wood look", href: "/collections?category=wood-look", image: "livingOak" },
  { name: "Bathroom tiles", href: "/collections?space=bathrooms", image: "bathGrey" },
  { name: "Sanitaryware", href: "/sanitaryware", image: "bathVanity" },
  { name: "Outdoor & parking", href: "/collections?space=outdoor", image: "exteriorPool" },
  { name: "Large format", href: "/collections?category=large-format", image: "heroLiving" },
  { name: "Kitchen tiles", href: "/collections?space=kitchens", image: "kitchenOak" },
  { name: "Stone look", href: "/collections?category=stone-look", image: "bathStone" },
  { name: "Bedroom floors", href: "/collections?space=bedrooms", image: "bedroomCalm" },
  { name: "Wall tiles", href: "/collections?surface=wall", image: "bathMarble" },
  { name: "Commercial", href: "/collections?space=commercial", image: "commercialLounge" },
  { name: "Floor tiles", href: "/collections?surface=floor", image: "hallHerringbone" },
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
    <section aria-labelledby="hero-title" className="on-dark relative isolate flex h-[100svh] min-h-[40rem] flex-col overflow-hidden bg-graphite text-chalk">
      <div className="absolute inset-0 -z-10">
        <Photo name="texGraphiteStone" priority sizes="100vw" className="scale-110 blur-[2px]" />
      </div>
      {/* Flat overlay for calm and contrast; no gradient */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-graphite/70" />
      <TileIntro />

      <div className="flex flex-1 flex-col items-center justify-center px-6 pt-24 text-center md:pt-28">
        <motion.p {...rise(0.15)} className="eyebrow text-chalk/75">
          {business.name}
        </motion.p>
        <motion.h1 {...rise(0.3)} id="hero-title" className="display-1 mt-4 text-balance md:mt-5">
          Every surface. <em>Every space.</em>
        </motion.h1>
        <motion.p {...rise(0.45)} className="body-3 mt-4 max-w-[520px] text-pretty text-chalk/80 md:mt-5">
          Tiles, surfaces and complete Jaquar sanitaryware for the homes of Proddatur.
        </motion.p>
        <motion.div {...rise(0.6)} className="mt-6 flex flex-wrap items-center justify-center gap-3 md:mt-8">
          <ButtonLink
            href="/collections"
            variant="light"
            className="rounded-full"
            icon={<span aria-hidden className="transition-transform duration-500 ease-soft group-hover/btn:translate-x-1">→</span>}
          >
            Explore collections
          </ButtonLink>
          <Link
            href="/showroom"
            className="glass-dark group/sr inline-flex min-h-11 items-center gap-3 rounded-full py-2 pr-5 pl-4 text-left text-chalk transition-[color,transform] duration-300 ease-soft hover:text-stone active:scale-[0.98]"
          >
            <MapPin aria-hidden className="size-4 shrink-0 opacity-75" strokeWidth={1.5} />
            <span className="flex flex-col gap-0.5">
              <span className="button-sm uppercase tracking-[0.14em]">Visit the showroom</span>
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
        className="h-[44svh] min-h-64 shrink-0 pb-4"
      >
        <ArcGallery items={galleryItems} label="Shop by category" />
      </motion.div>
    </section>
  );
}
