import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { ArrowRightIcon } from "@/components/ui/icons";
import { InternshipBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import type { Experience } from "@/content/schemas";
import { formatDateRange } from "@/lib/format";

/**
 * Contribution-level internship card (FR-02, FR-03, spec 9.1).
 * Uses `InternshipBadge` and contribution-level bullets only.
 */
export function ExperienceCard({ experience }: { experience: Experience }) {
  const highlights = experience.contributions.slice(0, 3);

  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <InternshipBadge />
          {experience.placeholder ? (
            <span className="font-mono text-label uppercase text-warning">Dev placeholder</span>
          ) : null}
        </div>
        <span className="font-mono text-small text-text-muted">
          {formatDateRange(experience.startDate, experience.endDate)}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <Heading level={3}>{experience.organization}</Heading>
          {experience.roleTitle ? (
            <p className="mt-1 text-body-lg text-text-secondary">{experience.roleTitle}</p>
          ) : null}
        </div>
      </div>

      <p className="mt-4 max-w-[68ch] text-text-secondary">{experience.overview}</p>

      {highlights.length > 0 ? (
        <ul className="mt-5 list-disc space-y-2 pl-5 text-small text-text-secondary">
          {highlights.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}

      <ul aria-label="Technologies used" className="mt-6 flex flex-wrap gap-2">
        {experience.technologies.slice(0, 6).map((tech) => (
          <li key={tech}>
            <Tag>{tech}</Tag>
          </li>
        ))}
      </ul>

      <div className="mt-7">
        <ButtonLink href={`/experience/${experience.slug}`} variant="secondary" size="md">
          Read case study
          <ArrowRightIcon className="size-[1.1em]" />
        </ButtonLink>
      </div>
    </Card>
  );
}
