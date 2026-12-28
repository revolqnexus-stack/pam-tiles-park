"use client";

import { Photo } from "@/components/ui/photo";
import { FloorLayers, FloorSwitcher, useFloorSwitcher } from "./floor-switcher";

/**
 * The room and floor switcher that used to sit in the homepage hero, now on
 * its own page under Tools. Same stills, same swatches.
 */
export function FloorPreview() {
  const floors = useFloorSwitcher();
  return (
    <div className="on-dark relative isolate flex aspect-[4/5] items-end overflow-hidden rounded-3xl bg-graphite text-chalk sm:aspect-[16/10] lg:aspect-[16/8]">
      <div className="absolute inset-0 -z-10 scale-[1.04]">
        <Photo name="heroLiving" priority sizes="(min-width: 1440px) 1344px, 100vw" className="object-[30%_center]" />
        <FloorLayers state={floors} />
      </div>
      <div className="flex w-full flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between md:p-6">
        <FloorSwitcher state={floors} />
        <p className="caption-5 max-w-56 text-chalk/80 sm:text-right">Illustrative room. Floors are digital previews at each tile&apos;s listed size.</p>
      </div>
    </div>
  );
}
