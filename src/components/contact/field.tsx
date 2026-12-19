import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
};

export const fieldControlClasses =
  "w-full rounded-md border border-border-input bg-surface-2 px-3.5 py-2.5 text-base " +
  "text-text-primary placeholder:text-text-muted transition-colors duration-150 ease-soft " +
  "focus:border-accent-hover focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

/**
 * Accessible form field wrapper (spec 7.2, 7.6, 10):
 * explicit label, high-contrast input boundary (`border-input`) and inline error message.
 */
export function Field({
  id,
  label,
  error,
  hint,
  required = false,
  children,
  className,
}: FieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="block text-small font-medium text-text-primary">
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-1 text-accent">
              *
            </span>
          ) : null}
        </label>
        {hint ? (
          <span id={hintId} className="font-mono text-label text-text-muted">
            {hint}
          </span>
        ) : null}
      </div>

      {children}

      {error ? (
        <p id={errorId} role="alert" className="text-small text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
