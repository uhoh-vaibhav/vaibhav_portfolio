import { PointerGlow } from "@/components/motion/pointer-glow";

/**
 * CSS-only hero background: subtle emerald glow, 1 px horizon line, reduced masked grid
 * (complementing the site-wide Midnight Aurora backdrop), and fine-pointer highlight.
 */
export function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="hero-horizon mx-auto h-px w-full max-w-[1280px]" />
      <div className="hero-glow absolute inset-0" />
      <div className="hero-grid absolute inset-0" />
      <PointerGlow />
    </div>
  );
}
