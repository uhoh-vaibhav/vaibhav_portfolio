import type { ComponentType } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ArchitectureFigure, Figure } from "@/components/mdx";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Divider } from "@/components/ui/divider";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { ArrowRightIcon, GitHubIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import type { Project } from "@/content/schemas";

const contextLabels: Record<Project["context"], string> = {
  personal: "Personal project",
  academic: "Academic project",
  "open-source": "Open-source project",
};

type ProjectDetailTemplateProps = {
  project: Project;
  prev: Project | null;
  next: Project | null;
  MdxBody: ComponentType | null;
};

/**
 * Project detail template (spec 9.4, FR-04, FR-14):
 * Title, summary, honest status badge, context, links, stack, problem/solution/contributions,
 * optional MDX & media, challenges & lessons, and previous/next project navigation.
 */
export function ProjectDetailTemplate({
  project,
  prev,
  next,
  MdxBody,
}: ProjectDetailTemplateProps) {
  const screenshots = project.media?.screenshots ?? [];

  return (
    <article>
      <header className="border-b border-border-subtle pb-12 pt-10 sm:pb-16 sm:pt-14">
        <Container>
          <Breadcrumbs
            items={[{ label: "Projects", href: "/projects" }, { label: project.title }]}
            className="mb-8"
          />

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge kind={project.status} />
            <span className="font-mono text-label uppercase text-text-muted">
              {contextLabels[project.context]} &middot; {project.year}
            </span>
            {project.placeholder ? (
              <span className="font-mono text-label uppercase text-warning">Dev placeholder</span>
            ) : null}
          </div>

          <Heading level={1} className="mt-5 max-w-[24ch]">
            {project.title}
          </Heading>
          <p className="mt-5 max-w-[64ch] text-body-lg text-text-secondary">{project.summary}</p>

          <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>

          {project.links.github || project.links.live ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {project.links.github ? (
                <ExternalLink
                  href={project.links.github}
                  showIcon
                  className={buttonClasses({ variant: "primary", size: "md" })}
                >
                  <GitHubIcon className="size-[1.05em]" />
                  Repository
                </ExternalLink>
              ) : null}
              {project.links.live ? (
                <ExternalLink
                  href={project.links.live}
                  showIcon
                  className={buttonClasses({ variant: "secondary", size: "md" })}
                >
                  Live demo
                </ExternalLink>
              ) : null}
            </div>
          ) : null}
        </Container>
      </header>

      <Container size="prose" className="py-12 sm:py-16">
        {project.media?.cover ? (
          <Figure
            src={project.media.cover.src}
            alt={project.media.cover.alt}
            caption={project.media.cover.caption}
            className="mt-0 mb-12"
          />
        ) : null}

        <section aria-labelledby="problem-heading">
          <Heading level={2} id="problem-heading">
            Problem
          </Heading>
          <p className="mt-4 text-text-secondary">{project.problem}</p>
        </section>

        <section aria-labelledby="solution-heading" className="mt-12">
          <Heading level={2} id="solution-heading">
            Solution
          </Heading>
          <p className="mt-4 text-text-secondary">{project.solution}</p>
        </section>

        {project.contributions.length > 0 ? (
          <section aria-labelledby="contributions-heading" className="mt-12">
            <Heading level={2} id="contributions-heading">
              Key technical contributions
            </Heading>
            <ul className="mt-4 list-disc space-y-2.5 pl-6 text-text-secondary">
              {project.contributions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {project.media?.diagram ? (
          <section aria-labelledby="architecture-heading" className="mt-12">
            <Heading level={2} id="architecture-heading">
              Architecture
            </Heading>
            <ArchitectureFigure
              src={project.media.diagram.src}
              alt={project.media.diagram.alt}
              caption={project.media.diagram.caption}
            />
          </section>
        ) : null}

        {MdxBody ? (
          <div className="mt-12">
            <MdxBody />
          </div>
        ) : null}

        {screenshots.length > 0 ? (
          <section aria-labelledby="screenshots-heading" className="mt-12">
            <Heading level={2} id="screenshots-heading">
              Screenshots
            </Heading>
            <div className="mt-6 space-y-8">
              {screenshots.map((shot) => (
                <Figure
                  key={shot.src}
                  src={shot.src}
                  alt={shot.alt}
                  caption={shot.caption}
                  className="my-0"
                />
              ))}
            </div>
          </section>
        ) : null}

        {(project.challenges && project.challenges.length > 0) ||
        (project.lessons && project.lessons.length > 0) ? (
          <section aria-labelledby="challenges-heading" className="mt-12">
            <Heading level={2} id="challenges-heading">
              Challenges and lessons
            </Heading>
            {project.challenges && project.challenges.length > 0 ? (
              <ul className="mt-4 list-disc space-y-2.5 pl-6 text-text-secondary">
                {project.challenges.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {project.lessons && project.lessons.length > 0 ? (
              <ul className="mt-4 list-disc space-y-2.5 pl-6 text-text-secondary">
                {project.lessons.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}

        <Divider className="my-12" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            {project.links.github ? (
              <ExternalLink
                href={project.links.github}
                showIcon
                className={buttonClasses({ variant: "secondary", size: "md" })}
              >
                <GitHubIcon className="size-[1.05em]" />
                View on GitHub
              </ExternalLink>
            ) : null}
            {project.links.live ? (
              <ExternalLink
                href={project.links.live}
                showIcon
                className={buttonClasses({ variant: "outline", size: "md" })}
              >
                Open live site
              </ExternalLink>
            ) : null}
          </div>

          <ButtonLink href="/projects" variant="ghost" size="md">
            All projects
            <ArrowRightIcon className="size-[1.1em]" />
          </ButtonLink>
        </div>

        {prev || next ? (
          <nav
            aria-label="Adjacent projects"
            className="mt-10 grid grid-cols-1 gap-4 border-t border-border-subtle pt-8 sm:grid-cols-2"
          >
            {prev ? (
              <Card interactive className="min-w-0 p-5">
                <span className="font-mono text-label uppercase text-text-muted">Previous</span>
                <p className="mt-1 font-medium text-text-primary">
                  <ButtonLink
                    href={`/projects/${prev.slug}`}
                    variant="link"
                    className="max-w-full justify-start whitespace-normal text-left text-text-primary hover:text-accent-hover"
                  >
                    {prev.title}
                  </ButtonLink>
                </p>
              </Card>
            ) : (
              <div />
            )}
            {next ? (
              <Card interactive className="min-w-0 p-5 sm:text-right">
                <span className="font-mono text-label uppercase text-text-muted">Next</span>
                <p className="mt-1 font-medium text-text-primary">
                  <ButtonLink
                    href={`/projects/${next.slug}`}
                    variant="link"
                    className="max-w-full justify-start whitespace-normal text-left text-text-primary hover:text-accent-hover sm:justify-end sm:text-right"
                  >
                    {next.title}
                  </ButtonLink>
                </p>
              </Card>
            ) : null}
          </nav>
        ) : null}
      </Container>
    </article>
  );
}
