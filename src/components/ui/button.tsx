import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "link";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap " +
  "select-none transition-colors duration-150 ease-soft " +
  "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-deep",
  secondary:
    "border border-border-strong bg-transparent text-text-primary hover:border-accent hover:text-accent-hover",
  outline:
    "border border-accent bg-transparent text-accent hover:bg-accent-subtle hover:text-accent-hover",
  ghost: "bg-transparent text-text-secondary hover:bg-surface-2 hover:text-text-primary",
  link: "h-auto min-h-0 px-0 text-accent underline-offset-4 hover:text-accent-hover hover:underline",
};

// md and lg meet the 44 px touch-target guideline. `sm` is for dense desktop-only placements.
const sizes: Record<ButtonSize, string> = {
  sm: "h-10 px-3.5 text-small",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-12 px-6 text-base",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(base, variants[variant], variant !== "link" && sizes[size], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

/** Internal navigation styled as a button. For external URLs use <ExternalLink className={buttonClasses()}>. */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}
