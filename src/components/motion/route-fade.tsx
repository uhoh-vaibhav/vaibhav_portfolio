"use client";

import { m, useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";

let hasHydrated = false;

/**
 * Subtle route fade for soft client navigations (spec 7.5, Phase 2).
 * Initial server render stays at opacity 1 so Largest Contentful Paint and noscript users are
 * never delayed; subsequent navigations play a brief opacity transition unless reduced motion
 * is preferred.
 */
export function RouteFade({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const shouldFade = hasHydrated;

  useEffect(() => {
    hasHydrated = true;
  }, []);

  if (!shouldFade) {
    return <div>{children}</div>;
  }

  return (
    <m.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}
