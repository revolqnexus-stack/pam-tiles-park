"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Photo } from "@/components/ui/photo";
import { Reveal } from "@/components/ui/reveal";
import { business } from "@/data/business";
import { quickWhatsappUrl } from "@/lib/whatsapp";

/**
 * Portrait spread for a person PAM chooses to feature (business.featuredPerson).
 * Renders nothing until that is filled in. Copy describes only what a visitor
 * can do; no job title is shown until PAM confirms it.
 */
export function MeetGautam() {
  const person = business.featuredPerson;
  const reduce = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "end start"] });
  // Portrait settles into the frame while the name slides the other way
  const scale = useTransform(scrollYProgress, [0, 0.55], [1.16, 1]);
  const photoY = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);
  const nameX = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);
  if (!person) return null;
  const [first, ...rest] = person.name.split(" ");

  return (
    <section aria-labelledby="featured-person-title" className="on-dark relative overflow-hidden bg-graphite text-chalk">
      {/* Oversized outline name running behind the spread */}
      <motion.p
        aria-hidden
        style={reduce ? undefined : { x: nameX }}
        className="pointer-events-none absolute top-10 left-0 whitespace-nowrap font-serif text-[clamp(6rem,17vw,16rem)] leading-none text-transparent select-none [-webkit-text-stroke:1px_rgb(243_236_224/0.09)] md:top-16"
      >
        {person.name} · {person.name}
      </motion.p>

      <div className="relative mx-auto grid max-w-[90rem] gap-12 px-6 py-20 md:py-24 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12">
        <div className="relative lg:col-span-6 lg:col-start-1">
          {/* Bronze hairline offset behind the photo, like a sample board mount */}
          <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-3xl border border-bronze/40 md:translate-x-6 md:translate-y-6" />
          <div ref={frame} className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-stone/20">
            <motion.div style={reduce ? undefined : { scale, y: photoY }} className="absolute inset-0">
              <Image
                src={person.photo}
                alt={person.photoAlt}
                fill
                sizes="(min-width: 1024px) 45vw, 92vw"
                className="object-cover object-[50%_30%]"
              />
            </motion.div>
            <span className="glass-dark absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 caption-4 uppercase tracking-[0.14em] text-chalk md:bottom-6 md:left-6">
              <span aria-hidden className="size-1.5 rounded-full bg-bronze" />
              {person.place}
            </span>
          </div>
          {/* Marble swatch tucked over the corner, echoing the slab in the photo */}
          <div className="absolute -right-2 -bottom-8 hidden size-28 overflow-hidden rounded-full ring-8 ring-graphite sm:block md:-right-6 lg:-right-10 lg:size-36">
            <Photo name="texCalacatta" alt="" sizes="144px" />
          </div>
        </div>

        <div className="lg:col-span-5 lg:col-start-8">
          <Reveal>
            <p className="eyebrow section-no text-stone">The face of the showroom</p>
            <h2 id="featured-person-title" className="heading-1 mt-6 md:text-7xl lg:text-8xl">
              {rest.length ? first : `${first}.`}
              {rest.length > 0 && (
                <>
                  <br />
                  <em className="text-stone">{rest.join(" ")}.</em>
                </>
              )}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div aria-hidden className="mt-10 h-px w-16 bg-bronze" />
            <p className="body-1 mt-8 max-w-md text-pretty text-chalk">
              Walk into the showroom and you will find {person.firstName} among the slabs, ready to lay out floors, walls and
              bathroom fittings side by side.
            </p>
            <p className="body-3 mt-4 max-w-md text-pretty text-chalk/70">
              Bring a plan, a photo of your room or just an idea. Send a message first and the right options will be
              waiting when you arrive.
            </p>
          </Reveal>
          <Reveal delay={0.18} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={quickWhatsappUrl(`Hello ${person.firstName}. I would like to visit the showroom.`)} variant="light">
              Message {person.firstName}
            </ButtonLink>
            <ButtonLink href="/about" variant="outline-light">
              About PAM
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
