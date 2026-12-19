import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { TimelineEntry } from "@/content/schemas";

const kindLabels: Record<TimelineEntry["kind"], string> = {
  education: "Education",
  internship: "Internship",
  publication: "Publication",
  milestone: "Milestone",
};

/**
 * Static vertical journey timeline (spec 9.2, FR-03). Uses scroll reveal only.
 */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) return null;

  return (
    <ol className="relative space-y-8 border-l border-border-subtle pl-6 sm:pl-8">
      {entries.map((entry, index) => (
        <li key={entry.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[calc(1.5rem+5px)] top-1.5 size-2.5 rounded-full border border-accent bg-bg sm:-left-[calc(2rem+5px)]"
          />
          <Reveal delay={Math.min(index, 4) * 0.06}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono text-label uppercase text-accent">
                {kindLabels[entry.kind]}
              </span>
              <span aria-hidden="true" className="text-text-muted">
                &middot;
              </span>
              <span className="font-mono text-small text-text-muted">{entry.period}</span>
              {entry.placeholder ? (
                <span className="font-mono text-label uppercase text-warning">Dev placeholder</span>
              ) : null}
            </div>
            <h3 className="mt-2 text-h4 text-text-primary">{entry.title}</h3>
            <p className="mt-0.5 text-small font-medium text-text-secondary">{entry.context}</p>
            <p className="mt-2 max-w-[68ch] text-text-secondary">{entry.description}</p>
            {entry.href ? (
              <p className="mt-3">
                <Link
                  href={entry.href}
                  className="inline-flex items-center gap-1.5 text-small font-medium text-accent underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
                >
                  View details
                  <ArrowRightIcon className="size-4" />
                </Link>
              </p>
            ) : null}
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
