import { cn } from "@/lib/utils";

/** Professional availability indicator (FR-12). The pulse is disabled under reduced motion. */
export function AvailabilityPill({ text, className }: { text: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2.5 rounded-xl sm:rounded-full border border-border-subtle bg-surface-1/80 px-3.5 py-1.5",
        "text-small text-text-secondary",
        className,
      )}
    >
      <span className="relative flex size-2" aria-hidden="true">
        <span className="absolute inline-flex size-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex size-2 rounded-full bg-accent" />
      </span>
      {text}
    </p>
  );
}
