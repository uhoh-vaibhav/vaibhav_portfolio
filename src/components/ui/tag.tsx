import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Technology label: Geist Mono, never a proficiency rating (CR-08). */
export function Tag({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border-subtle bg-surface-2 px-2.5 py-0.5",
        "font-mono text-small text-text-secondary",
        className,
      )}
      {...props}
    />
  );
}
