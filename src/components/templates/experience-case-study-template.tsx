import type { ComponentType } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ConfidentialityNotice } from "@/components/mdx";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Divider } from "@/components/ui/divider";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { ArrowRightIcon } from "@/components/ui/icons";
import { InternshipBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import type { Experience } from "@/content/schemas";
import { formatDateRange } from "@/lib/format";

type ExperienceCaseStudyTemplateProps = {
  entry: Experience;
  MdxBody: ComponentType | null;
};

/**
 * Experience case-study template (spec 9.5, FR-05, FR-14, decision 18):
 * Sections appear in the exact approved order with ConfidentialityNotice at the top and zero
 * slots for repository links, screenshots or live demos.
 */
export function ExperienceCaseStudyTemplate({ entry, MdxBody }: ExperienceCaseStudyTemplateProps) {
  const duration = formatDateRange(entry.startDate, entry.endDate);

  return (
    <article>
      <header className="border-b border-border-subtle pb-12 pt-10 sm:pb-16 sm:pt-14">
        <Container>
          <Breadcrumbs
            items={[
              { label: "About", href: "/about" },
              { label: "Experience", href: "/about#experience" },
              { label: entry.organization },
            ]}
            className="mb-8"
          />

          <div className="flex flex-wrap items-center gap-3">
            <InternshipBadge />
            <span className="font-mono text-label uppercase text-text-muted">{duration}</span>
            {entry.placeholder ? (
              <span className="font-mono text-label uppercase text-warning">Dev placeholder</span>
            ) : null}
          </div>

          <Heading level={1} className="mt-5">
            {entry.organization}
          </Heading>

          {entry.publicLink ? (
            <div className="mt-6">
              <ExternalLink
                href={entry.publicLink}
                showIcon
                className={buttonClasses({ variant: "secondary", size: "md" })}
              >
                Company website
              </ExternalLink>
            </div>
          ) : null}
        </Container>
      </header>

      <Container size="prose" className="py-12 sm:py-16">
        <ConfidentialityNotice message={entry.notice?.message} />

        <section aria-labelledby="overview-heading" className="mt-10">
          <Heading level={2} id="overview-heading">
            Internship overview
          </Heading>
          <p className="mt-4 text-text-secondary">{entry.overview}</p>
        </section>

        <section aria-labelledby="role-heading" className="mt-12">
          <Heading level={2} id="role-heading">
            Role and duration
          </Heading>
          <Card className="mt-4">
            <dl className="grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="font-mono text-label uppercase text-text-muted">Role</dt>
                <dd className="mt-1 font-medium text-text-primary">
                  {entry.roleTitle ?? "Role title pending"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-label uppercase text-text-muted">Duration</dt>
                <dd className="mt-1 font-medium text-text-primary">{duration}</dd>
              </div>
              <div>
                <dt className="font-mono text-label uppercase text-text-muted">Status</dt>
                <dd className="mt-1 font-medium text-accent">Completed</dd>
              </div>
            </dl>
          </Card>
        </section>

        <section aria-labelledby="technologies-heading" className="mt-12">
          <Heading level={2} id="technologies-heading">
            Technologies used
          </Heading>
          <ul className="mt-4 flex flex-wrap gap-2">
            {entry.technologies.map((tech) => (
              <li key={tech}>
                <Tag>{tech}</Tag>
              </li>
            ))}
          </ul>
        </section>

        {entry.responsibilities.length > 0 ? (
          <section aria-labelledby="responsibilities-heading" className="mt-12">
            <Heading level={2} id="responsibilities-heading">
              Responsibilities
            </Heading>
            <ul className="mt-4 list-disc space-y-2.5 pl-6 text-text-secondary">
              {entry.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {entry.contributions.length > 0 ? (
          <section aria-labelledby="contributions-heading" className="mt-12">
            <Heading level={2} id="contributions-heading">
              General technical contributions
            </Heading>
            <ul className="mt-4 list-disc space-y-2.5 pl-6 text-text-secondary">
              {entry.contributions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {entry.challenges.length > 0 ? (
          <section aria-labelledby="challenges-heading" className="mt-12">
            <Heading level={2} id="challenges-heading">
              Engineering challenges
            </Heading>
            <ul className="mt-4 list-disc space-y-2.5 pl-6 text-text-secondary">
              {entry.challenges.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {entry.learnings.length > 0 ? (
          <section aria-labelledby="learnings-heading" className="mt-12">
            <Heading level={2} id="learnings-heading">
              Learning outcomes
            </Heading>
            <ul className="mt-4 list-disc space-y-2.5 pl-6 text-text-secondary">
              {entry.learnings.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {MdxBody ? (
          <div className="mt-12">
            <MdxBody />
          </div>
        ) : null}

        <Divider className="my-12" />

        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href="/about#experience" variant="secondary" size="md">
            Back to About
          </ButtonLink>
          <ButtonLink href="/contact" size="md">
            Contact me
            <ArrowRightIcon className="size-[1.1em]" />
          </ButtonLink>
        </div>
      </Container>
    </article>
  );
}
