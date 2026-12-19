"use client";

import { useEffect, useRef } from "react";

/**
 * Soft emerald highlight that follows the pointer. Desktop fine-pointer devices only; disabled
 * under reduced motion. Updates two CSS variables on animation frames. No canvas, no layout work.
 */
export function PointerGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion) return;

    let frame = 0;
    const onMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = host.getBoundingClientRect();
        el.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
        el.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
      });
    };

    host.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-glow pointer-events-none absolute inset-0"
    />
  );
}
