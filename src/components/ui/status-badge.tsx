import { cn } from "@/lib/utils";

export type BadgeKind =
  "completed" | "in-progress" | "prototype" | "academic" | "internship" | "published";

const config: Record<BadgeKind, { label: string; dot: string; text: string }> = {
  completed: { label: "Completed", dot: "bg-accent", text: "text-accent" },
  "in-progress": { label: "In progress", dot: "bg-warning", text: "text-warning" },
  prototype: { label: "Prototype", dot: "bg-text-muted", text: "text-text-secondary" },
  academic: { label: "Academic project", dot: "bg-highlight", text: "text-highlight" },
  internship: { label: "Internship contribution", dot: "bg-accent", text: "text-accent" },
  published: { label: "Published in IEEE Xplore", dot: "bg-accent", text: "text-accent" },
};

/**
 * Honest status badge (CR-07). Meaning is carried by the text label, not by color alone.
 * `internship` replaces project statuses on experience case studies so company work is never
 * presented as an independently owned project.
 */
export function StatusBadge({ kind, className }: { kind: BadgeKind; className?: string }) {
  const { label, dot, text } = config[kind];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface-1 px-3 py-1",
        "font-mono text-label uppercase",
        text,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

export function InternshipBadge({ className }: { className?: string }) {
  return <StatusBadge kind="internship" className={className} />;
}
