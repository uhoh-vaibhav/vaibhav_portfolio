import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";
import { research, site } from "@/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildScholarlyArticleJsonLd } from "@/lib/seo/structured-data";
import { resolveSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = research
  ? buildPageMetadata({
      title: research.title,
      description: `${research.conference} peer-reviewed paper published in IEEE Xplore.`,
      path: "/research",
    })
  : { title: "Research", robots: { index: false, follow: false } };

/**
 * Research page (FR-06, spec 9.6, 11.4): hidden completely until verified IEEE Xplore
 * details exist.
 */
export default function ResearchPage() {
  if (!research) notFound();

  const articleJsonLd = buildScholarlyArticleJsonLd({
    siteUrl: resolveSiteUrl(),
    research,
    authorName: site.siteName,
  });

  return (
    <article>
      <JsonLd data={articleJsonLd} />
      <header className="border-b border-border-subtle pb-12 pt-14 sm:pb-16 sm:pt-20">
        <Container size="prose">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge kind="published" />
            <span className="font-mono text-label uppercase text-text-muted">
              {research.conference}
            </span>
          </div>

          <Heading level={1} className="mt-5">
            {research.title}
          </Heading>

          {research.researchArea ? (
            <p className="mt-4 font-mono text-small text-accent">{research.researchArea}</p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ExternalLink
              href={research.xploreUrl}
              showIcon
              className={buttonClasses({ variant: "primary", size: "md" })}
            >
              Read on IEEE Xplore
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
          </div>
        </Container>
      </header>

      <Container size="prose" className="space-y-10 py-12 sm:py-16">
        {research.summary ? (
          <section aria-labelledby="abstract-heading">
            <Heading level={2} id="abstract-heading">
              Summary
            </Heading>
            <p className="mt-4 text-text-secondary">{research.summary}</p>
          </section>
        ) : null}

        {research.authorshipNote ? (
          <Card>
            <Heading level={2} visual="h4">
              Authorship and contribution
            </Heading>
            <p className="mt-3 text-text-secondary">{research.authorshipNote}</p>
          </Card>
        ) : null}

        {research.keywords && research.keywords.length > 0 ? (
          <section aria-labelledby="keywords-heading">
            <Heading level={2} id="keywords-heading" visual="h4">
              Keywords
            </Heading>
            <ul className="mt-4 flex flex-wrap gap-2">
              {research.keywords.map((keyword) => (
                <li key={keyword}>
                  <Tag>{keyword}</Tag>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </article>
  );
}
