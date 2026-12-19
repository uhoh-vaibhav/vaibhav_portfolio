import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  /** Adds hover feedback. Only use for cards that are fully clickable or contain the main link. */
  interactive?: boolean;
};

export function Card({ as: Tag = "div", interactive = false, className, ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        "rounded-lg border border-border-subtle bg-surface-1 p-6",
        interactive &&
          "transition-colors duration-150 ease-soft hover:border-border-strong hover:bg-surface-2",
        className,
      )}
      {...props}
    />
  );
}
