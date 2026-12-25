"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** "side" docks to the right on desktop; "center" for lightboxes */
  variant?: "side" | "center";
  labelledById?: string;
};

/**
 * Modal built on the native <dialog> element, which gives focus trapping,
 * Escape to close and an inert background for free.
 * Opens as a bottom sheet on phones and a side panel on larger screens.
 */
export function Sheet({ open, onClose, title, description, children, variant = "side" }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const position =
    variant === "side"
      ? "mt-auto mb-0 max-h-[92dvh] w-full max-w-none sm:my-0 sm:mr-0 sm:ml-auto sm:h-dvh sm:max-h-dvh sm:w-[30rem] backdrop:bg-graphite/50"
      : "m-auto max-h-[92dvh] w-[min(64rem,calc(100vw-2rem))] max-w-none backdrop:bg-graphite/80";

  return (
    <dialog
      ref={ref}
      onClose={() => {
        document.documentElement.style.overflow = "";
        onClose();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself) closes it
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
      className={`sheet ${position} overflow-hidden bg-chalk p-0 text-graphite open:flex open:flex-col backdrop:backdrop-blur-[2px]`}
    >
      <div className="flex items-start justify-between gap-6 border-b border-line px-6 py-6 sm:px-8">
        <div>
          <h2 className="heading-4">{title}</h2>
          {description && <p className="body-6 mt-2 text-ink-soft">{description}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mr-2 -mt-1 grid size-11 shrink-0 place-items-center text-graphite transition-colors duration-300 ease-soft hover:bg-stone/50"
          aria-label="Close"
        >
          <X className="size-5" strokeWidth={1.5} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 sm:px-8">{children}</div>
    </dialog>
  );
}
