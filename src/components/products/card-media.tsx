"use client";

import { Maximize2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Photo } from "@/components/ui/photo";
import { roomRenders } from "@/data/renders";

type Props = {
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  roomImage: string;
  sizeLabel: string | null;
  sizes: string;
  priority?: boolean;
};

/**
 * Card image that turns from the flat slab to the same tile laid in a room.
 * Hover (on devices that can hover) or the "At scale" toggle shows the room,
 * which matters on phones where there is no hover. The room is a
 * pre-rendered preview at the tile's listed size; products without one fall
 * back to their room photograph.
 */
export function CardMedia({ slug, name, image, imageAlt, roomImage, sizeLabel, sizes, priority }: Props) {
  const [pinned, setPinned] = useState(false);
  const render = roomRenders[slug];
  const show = pinned ? "opacity-100" : "opacity-0 group-hover:opacity-100";

  return (
    <>
      <Photo
        name={image}
        alt={imageAlt}
        sizes={sizes}
        priority={priority}
        className="transition-transform duration-[1200ms] ease-soft group-hover:scale-[1.04]"
      />
      <div aria-hidden={!pinned} className={`absolute inset-0 transition-opacity duration-700 ease-soft ${show}`}>
        {render ? (
          <Image
            src={render.src}
            alt={`${name} laid on a ${render.surface} in an illustrative room`}
            fill
            sizes={sizes}
            className="bg-stone object-cover"
          />
        ) : (
          <Photo name={roomImage} alt="" sizes={sizes} />
        )}
        <span className="glass-dark absolute bottom-3 left-3 flex flex-col rounded-xl px-3 py-1.5 caption-5 text-chalk">
          <span>{render ? "Illustrative room" : "Room photograph"}</span>
          {render && sizeLabel && <span className="tabular-nums text-chalk/75">{sizeLabel}</span>}
        </span>
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setPinned((v) => !v);
        }}
        aria-pressed={pinned}
        aria-label={pinned ? `Show the ${name} slab` : `Show ${name} in a room at scale`}
        className={`absolute right-3 bottom-3 z-10 inline-flex min-h-11 items-center gap-2 rounded-full px-3 button-xsm uppercase tracking-[0.14em] transition-[background-color,color,transform] duration-300 ease-soft active:scale-95 ${
          pinned ? "bg-chalk text-graphite" : "glass text-graphite"
        }`}
      >
        <Maximize2 aria-hidden className="size-3.5" strokeWidth={1.5} />
        {pinned ? "Slab" : "At scale"}
      </button>
    </>
  );
}
