import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { ArrowRightIcon, GitHubIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import type { Project } from "@/content/schemas";
import { cn } from "@/lib/utils";

const contextLabels: Record<Project["context"], string> = {
  personal: "Personal",
  academic: "Academic",
  "open-source": "Open source",
};

type ProjectShowcaseProps = {
  project: Project;
  /** Alternates media and text columns on desktop (spec 9.1, 9.3). */
  reverse?: boolean;
  index?: number;
  /** Use `2` directly under a page `<h1>`, `3` inside a titled section. */
  headingLevel?: 2 | 3;
};

/**
 * Full-width alternating project showcase (FR-04, spec 9.1 & 9.3):
 * 7 columns media frame + 5 columns summary on desktop; stacked on mobile/tablet.
 */
export function ProjectShowcase({
  project,
  reverse = false,
  index = 0,
  headingLevel = 3,
}: ProjectShowcaseProps) {
  const cover = project.media?.cover;

  return (
    <Reveal delay={Math.min(index, 4) * 0.06}>
      <article className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className={cn("relative lg:col-span-7", reverse && "lg:order-2")}>
          <div
            aria-hidden="true"
            className="project-spotlight pointer-events-none absolute -inset-x-3 -inset-y-6 -z-10 rounded-2xl sm:-inset-6"
          />
          <div className="group relative aspect-[16/10] rounded-xl border border-border-subtle bg-surface-1 transition-colors duration-150 ease-soft hover:border-border-strong">
            <Link
              href={`/projects/${project.slug}`}
              aria-label={`View ${project.title} case study`}
              className="absolute inset-0 z-10 rounded-xl"
            />
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
              {cover ? (
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-contain p-3 transition-transform duration-250 ease-soft group-hover:scale-[1.015] sm:p-4"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8"
                >
                  <div className="hero-grid absolute inset-0 opacity-35" />
                  <div className="relative flex items-center justify-between gap-4">
                    <span className="font-mono text-label uppercase text-accent">
                      {"// "}
                      {project.category}
                    </span>
                    <span className="font-mono text-label uppercase text-text-muted">
                      {project.year}
                    </span>
                  </div>
                  <div className="relative my-auto py-4">
                    <p className="font-mono text-h4 text-text-primary">{project.title}</p>
                    <p className="mt-2 max-w-[44ch] text-small text-text-muted">
                      {project.summary}
                    </p>
                  </div>
                  <div className="relative flex flex-wrap gap-2">
                    {project.tags.slice(0, 4).map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </div>
                </div>
              )}
              <span aria-hidden="true" className="corner-ticks absolute inset-3" />
            </div>
          </div>
        </div>

        <div className={cn("lg:col-span-5", reverse && "lg:order-1")}>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge kind={project.status} />
            <span className="font-mono text-label uppercase text-text-muted">
              {contextLabels[project.context]} &middot; {project.year}
            </span>
            {project.placeholder ? (
              <span className="font-mono text-label uppercase text-warning">Dev placeholder</span>
            ) : null}
          </div>

          <Heading level={headingLevel} visual="h3" className="mt-4">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors hover:text-accent-hover"
            >
              {project.title}
            </Link>
          </Heading>

          <p className="mt-3 text-body-lg text-text-secondary">{project.summary}</p>
          <p className="mt-3 text-small text-text-muted">{project.problem}</p>

          <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <li key={tag}>
                <Tag>{tag}</Tag>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ButtonLink href={`/projects/${project.slug}`} size="md">
              Case study
              <ArrowRightIcon className="size-[1.1em]" />
            </ButtonLink>
            {project.links.github ? (
              <ExternalLink
                href={project.links.github}
                showIcon
                className={buttonClasses({ variant: "secondary", size: "md" })}
              >
                <GitHubIcon className="size-[1.05em]" />
                GitHub
              </ExternalLink>
            ) : null}
            {project.links.live ? (
              <ExternalLink
                href={project.links.live}
                showIcon
                className={buttonClasses({ variant: "outline", size: "md" })}
              >
                Live
              </ExternalLink>
            ) : null}
          </div>
        </div>
      </article>
    </Reveal>
  );
}
