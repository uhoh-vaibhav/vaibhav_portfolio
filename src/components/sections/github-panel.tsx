import { Reveal } from "@/components/motion/reveal";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { GitHubIcon } from "@/components/ui/icons";
import { Section, SectionHeader } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import type { GithubSnapshot } from "@/lib/github/schema";

function formatUtcDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * GitHub panel on Home (FR-11, spec 9.1, 7.7):
 * Renders profile summary, up to 6 pinned repositories and aggregate language mix from the
 * committed build-time snapshot. Hidden cleanly when no snapshot or activity exists.
 */
export function GithubPanel({ snapshot }: { snapshot: GithubSnapshot | null }) {
  if (!snapshot) return null;
  if (snapshot.pinned.length === 0 && snapshot.languages.length === 0) return null;

  const updatedDate = formatUtcDate(snapshot.generatedAt);

  return (
    <Section id="github" aria-labelledby="github-heading" className="border-t border-border-subtle">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
        <SectionHeader
          id="github-heading"
          eyebrow="05 // open source"
          title="GitHub activity"
          description={`${snapshot.profile.publicRepos} public repositories · Updated ${updatedDate}`}
          className="mb-0 sm:mb-0"
        />
        <ExternalLink
          href={snapshot.profile.url}
          showIcon
          className={buttonClasses({ variant: "secondary", size: "md" })}
        >
          <GitHubIcon className="size-[1.05em]" />@{snapshot.profile.login}
        </ExternalLink>
      </div>

      {snapshot.pinned.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.pinned.map((repo, index) => (
            <Reveal key={repo.name} delay={Math.min(index, 4) * 0.06} className="h-full">
              <Card className="flex h-full flex-col justify-between gap-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Heading level={3} visual="h4">
                      <ExternalLink
                        href={repo.url}
                        showIcon
                        className="inline-flex items-center gap-1.5 text-text-primary underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
                      >
                        {repo.name}
                      </ExternalLink>
                    </Heading>
                    {repo.homepageUrl ? (
                      <ExternalLink
                        href={repo.homepageUrl}
                        showIcon
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-label uppercase text-accent underline-offset-4 hover:text-accent-hover hover:underline"
                      >
                        Live
                      </ExternalLink>
                    ) : null}
                  </div>

                  {repo.description ? (
                    <p className="mt-3 text-small text-text-secondary">{repo.description}</p>
                  ) : null}
                </div>

                <div className="space-y-4">
                  {repo.topics.length > 0 ? (
                    <ul aria-label={`${repo.name} topics`} className="flex flex-wrap gap-1.5">
                      {repo.topics.slice(0, 4).map((topic) => (
                        <li key={topic}>
                          <Tag>{topic}</Tag>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 font-mono text-small text-text-muted">
                    <span>{repo.primaryLanguage?.name ?? "Repository"}</span>
                    <span>
                      {repo.stars} {repo.stars === 1 ? "star" : "stars"} &middot; {repo.forks}{" "}
                      {repo.forks === 1 ? "fork" : "forks"}
                    </span>
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      ) : null}

      {snapshot.languages.length > 0 ? (
        <Card className="mt-8 p-6">
          <Heading level={3} visual="h4">
            Language distribution
          </Heading>
          <p className="mt-1 text-small text-text-muted">
            Aggregate breakdown across owned public repositories.
          </p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {snapshot.languages.map((lang) => (
              <li key={lang.name} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2 text-small">
                  <span className="font-medium text-text-primary">{lang.name}</span>
                  <span className="font-mono text-text-muted">{lang.percentage}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${Math.min(100, Math.max(2, lang.percentage))}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </Section>
  );
}
