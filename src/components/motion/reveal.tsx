"use client";

import { m, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds. Keep total stagger at 60 ms steps across at most five items (spec 7.5). */
  delay?: number;
};

/**
 * Scroll reveal: fade and rise 16 px, once. Under reduced motion it becomes a short fade with
 * no movement.
 *
 * Do NOT wrap the largest element on a page (the likely LCP element): it starts at opacity 0
 * and would delay Largest Contentful Paint. Use it for secondary content only.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reduce = useReducedMotion();
  return (
    <m.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reduce ? 0.15 : 0.5,
        delay: reduce ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </m.div>
  );
}
