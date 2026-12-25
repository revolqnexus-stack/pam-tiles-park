import { MapPin } from "lucide-react";
import { business } from "@/data/business";

export function MapEmbed({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-stone ${className}`}>
      {/* Visible until the map loads, or if it is blocked */}
      <a
        href={business.location.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="map-fallback absolute inset-0 flex flex-col items-center justify-center gap-3 text-graphite"
      >
        <span aria-hidden className="relative grid size-12 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-bronze/30 motion-reduce:animate-none" />
          <span className="relative grid size-10 place-items-center rounded-full bg-graphite text-chalk shadow-lg">
            <MapPin className="size-5" strokeWidth={1.5} />
          </span>
        </span>
        <span className="glass flex flex-col items-center gap-1 rounded-2xl px-5 py-3">
          <span className="title-4">{business.address.line1}, {business.address.city}</span>
          <span className="link-line link-line-static caption-4 uppercase tracking-[0.14em]">Open in Google Maps</span>
        </span>
      </a>
      <iframe
        title={`Map showing ${business.name} in ${business.address.city}`}
        src={business.location.embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="absolute inset-0 h-full w-full border-0 grayscale-[0.6] contrast-[0.95]"
        allowFullScreen
      />
    </div>
  );
}
