"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "./wishlist-store";

type Props = { slug: string; name: string; variant?: "icon" | "full"; className?: string };

export function WishlistButton({ slug, name, variant = "icon", className = "" }: Props) {
  const { has, toggle } = useWishlist();
  const saved = has(slug);
  const label = saved ? `Remove ${name} from saved surfaces` : `Save ${name}`;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={() => toggle(slug)}
        aria-pressed={saved}
        className={`inline-flex min-h-11 items-center justify-center gap-3 rounded-full border px-6 py-3 button-sm uppercase tracking-[0.14em] transition-colors duration-300 ease-soft active:scale-[0.98] ${
          saved ? "border-olive bg-olive text-chalk" : "border-graphite/40 text-graphite hover:border-graphite"
        } ${className}`}
      >
        <Heart aria-hidden className="size-4" strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
        {saved ? "Saved" : "Save surface"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className={`grid size-11 place-items-center rounded-full bg-chalk/90 text-graphite backdrop-blur-sm transition-[background-color,transform] duration-300 ease-soft hover:bg-chalk active:scale-95 ${className}`}
    >
      <Heart aria-hidden className="size-4" strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
