import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Level = 1 | 2 | 3 | 4;
type Visual = "display" | "h1" | "h2" | "h3" | "h4";

const visuals: Record<Visual, string> = {
  display: "text-display",
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
  h4: "text-h4",
};

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** Semantic level (document outline). */
  level: Level;
  /** Visual style when it should differ from the semantic level. */
  visual?: Visual;
};

/** Semantic level and visual size are separate so the heading order always stays logical. */
export function Heading({ level, visual, className, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      className={cn("text-balance text-text-primary", visuals[visual ?? `h${level}`], className)}
      {...props}
    />
  );
}
