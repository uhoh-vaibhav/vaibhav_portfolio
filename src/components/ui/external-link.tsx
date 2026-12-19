import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "./icons";

type ExternalLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "target" | "rel" | "children" | "aria-label"
> & {
  href: string;
  children?: ReactNode;
  /**
   * Accessible name for icon-only links (for example "GitHub profile"). The "opens in a new tab"
   * notice is appended automatically. Leave undefined when the link has visible text.
   */
  label?: string;
  /** Show a small trailing arrow icon after the text. */
  showIcon?: boolean;
};

/**
 * Every off-site link goes through this component so the secure attributes and the
 * "opens in a new tab" announcement can never be forgotten (spec FR-10, 7.6).
 */
export function ExternalLink({
  href,
  children,
  label,
  showIcon = false,
  className,
  ...props
}: ExternalLinkProps) {
  return (
    <a
      {...props}
      href={href}
      // Placed after the spread on purpose: these can never be overridden by a caller.
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label ? `${label}, opens in a new tab` : undefined}
      className={cn(className)}
    >
      {children}
      {showIcon ? <ArrowUpRightIcon className="size-[1em] shrink-0" /> : null}
      {label ? null : <span className="sr-only">, opens in a new tab</span>}
    </a>
  );
}
