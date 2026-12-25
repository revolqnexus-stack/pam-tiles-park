import { business } from "@/data/business";

export function MapEmbed({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-stone ${className}`}>
      {/* Visible until the map loads, or if it is blocked */}
      <a
        href={business.location.mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-graphite"
      >
        <span className="title-4">{business.address.line1}, {business.address.city}</span>
        <span className="link-line link-line-static caption-4 uppercase tracking-[0.14em]">Open in Google Maps</span>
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
