"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";

/** Copies the showroom address, for pasting into a cab app or a message. */
export function CopyAddress({ text, className = "" }: { text: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), 2400);
    return () => window.clearTimeout(t);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const Icon = state === "copied" ? Check : Copy;
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex min-h-11 items-center gap-2 button-sm uppercase tracking-[0.14em] transition-opacity duration-300 ease-soft hover:opacity-70 ${className}`}
    >
      <Icon aria-hidden className="size-4" strokeWidth={1.5} />
      <span className="link-line">Copy address</span>
      <span role="status" aria-live="polite" className="caption-5 normal-case tracking-normal opacity-75">
        {state === "copied" ? "Copied" : state === "failed" ? "Copy failed. Select the address above." : ""}
      </span>
    </button>
  );
}
