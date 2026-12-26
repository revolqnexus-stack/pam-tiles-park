"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A small glass label that trails the pointer over anything marked
 * `data-cursor="View"`. Mouse and trackpad only; touch screens and reduced
 * motion never see it. Pointer updates are batched into one frame.
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    let frame = 0;
    let last: PointerEvent | null = null;
    const apply = () => {
      frame = 0;
      const el = ref.current;
      if (!el || !last) return;
      el.style.setProperty("--x", `${last.clientX}px`);
      el.style.setProperty("--y", `${last.clientY}px`);
      const target = (last.target as Element | null)?.closest?.("[data-cursor]");
      const label = target?.getAttribute("data-cursor") ?? "";
      if (label) el.setAttribute("data-on", "");
      else el.removeAttribute("data-on");
      setText((t) => (label && label !== t ? label : t));
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => ref.current?.removeAttribute("data-on");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="cursor-label">
      <span className="glass-dark grid size-20 place-items-center rounded-full caption-3 uppercase tracking-[0.18em] text-chalk">{text}</span>
    </div>
  );
}
