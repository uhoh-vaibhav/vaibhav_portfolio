import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { ArrowRightIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import type { Research } from "@/content/schemas";

/**
 * Research publication card (FR-06, spec 9.1 & 9.6).
 * Rendered only when verified publication details exist.
 */
export function ResearchCard({ research }: { research: Research }) {
  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <StatusBadge kind="published" />
        <span className="font-mono text-small text-text-muted">{research.conference}</span>
      </div>

      <Heading level={3} className="mt-5 max-w-[60ch]">
        {research.title}
      </Heading>

      {research.authorshipNote ? (
        <p className="mt-3 text-small text-text-muted">{research.authorshipNote}</p>
      ) : null}

      {research.summary ? (
        <p className="mt-4 max-w-[68ch] text-text-secondary">{research.summary}</p>
      ) : null}

      {research.keywords && research.keywords.length > 0 ? (
        <ul aria-label="Keywords" className="mt-5 flex flex-wrap gap-2">
          {research.keywords.map((keyword) => (
            <li key={keyword}>
              <Tag>{keyword}</Tag>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <ExternalLink
          href={research.xploreUrl}
          showIcon
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          IEEE Xplore
        </ExternalLink>
        {research.doi ? (
          <ExternalLink
            href={`https://doi.org/${research.doi}`}
            showIcon
            className={buttonClasses({ variant: "secondary", size: "md" })}
          >
            DOI: {research.doi}
          </ExternalLink>
        ) : null}
        <ButtonLink href="/research" variant="ghost" size="md">
          Publication details
          <ArrowRightIcon className="size-[1.1em]" />
        </ButtonLink>
      </div>
    </Card>
  );
}
