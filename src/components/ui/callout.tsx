import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CalloutProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title?: ReactNode;
  tone?: "neutral" | "accent";
};

export function Callout({ title, tone = "neutral", className, children, ...props }: CalloutProps) {
  return (
    <div
      className={cn(
        "rounded-lg border p-5 text-small text-text-secondary",
        tone === "accent"
          ? "border-accent/40 bg-accent-subtle"
          : "border-border-subtle bg-surface-1",
        className,
      )}
      {...props}
    >
      {title ? <p className="mb-1 font-medium text-text-primary">{title}</p> : null}
      <div>{children}</div>
    </div>
  );
}
