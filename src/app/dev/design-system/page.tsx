import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AvatarSlot } from "@/components/avatar/avatar-slot";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Divider } from "@/components/ui/divider";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { StatusBadge, type BadgeKind } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const swatches = [
  ["bg", "bg-bg"],
  ["surface-1", "bg-surface-1"],
  ["surface-2", "bg-surface-2"],
  ["surface-3", "bg-surface-3"],
  ["border-subtle", "bg-border-subtle"],
  ["border-strong", "bg-border-strong"],
  ["border-input", "bg-border-input"],
  ["text-primary", "bg-text-primary"],
  ["text-secondary", "bg-text-secondary"],
  ["text-muted", "bg-text-muted"],
  ["accent", "bg-accent"],
  ["accent-hover", "bg-accent-hover"],
  ["accent-deep", "bg-accent-deep"],
  ["highlight", "bg-highlight"],
  ["warning", "bg-warning"],
  ["danger", "bg-danger"],
] as const;

const typeScale = [
  ["display", "text-display"],
  ["h1", "text-h1"],
  ["h2", "text-h2"],
  ["h3", "text-h3"],
  ["h4", "text-h4"],
  ["body-lg", "text-body-lg"],
  ["small", "text-small"],
] as const;

const badges: BadgeKind[] = [
  "completed",
  "in-progress",
  "prototype",
  "academic",
  "internship",
  "published",
];

/** Development-only reference page for the Phase 1 design system. Returns 404 in production. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <PageHeader
        eyebrow="dev only"
        title="Design system"
        description="Tokens and primitives from the approved specification (sections 7 and 10)."
      />

      <Section aria-labelledby="colors">
        <Heading level={2} id="colors" className="mb-6">
          Color tokens
        </Heading>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {swatches.map(([name, cls]) => (
            <li
              key={name}
              className="flex items-center gap-3 rounded-md border border-border-subtle p-3"
            >
              <span
                className={`size-8 shrink-0 rounded-sm border border-border-strong ${cls}`}
                aria-hidden="true"
              />
              <span className="font-mono text-small text-text-secondary">{name}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section aria-labelledby="type" className="border-t border-border-subtle">
        <Heading level={2} id="type" className="mb-6">
          Typography (Geist Sans + Geist Mono)
        </Heading>
        <div className="space-y-4">
          {typeScale.map(([name, cls]) => (
            <p key={name} className={`${cls} text-text-primary`}>
              <span className="mr-4 font-mono text-label uppercase text-text-muted">{name}</span>
              Backend-focused full-stack
            </p>
          ))}
          <p className="font-mono text-small text-text-secondary">
            Geist Mono: technology labels, dates, technical metadata
          </p>
        </div>
      </Section>

      <Section aria-labelledby="controls" className="border-t border-border-subtle">
        <Heading level={2} id="controls" className="mb-6">
          Buttons, badges, tags, links
        </Heading>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
          <ButtonLink href="/projects" size="lg">
            Large link button
          </ButtonLink>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          {badges.map((kind) => (
            <StatusBadge key={kind} kind={kind} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <Tag>Node.js</Tag>
          <Tag>TypeScript</Tag>
          <Tag>MongoDB</Tag>
        </div>
        <p className="mt-6 text-text-secondary">
          External links carry secure attributes and a screen-reader notice:{" "}
          <ExternalLink
            href="https://example.com"
            showIcon
            className="text-accent underline-offset-4 hover:underline"
          >
            example.com
          </ExternalLink>
        </p>
      </Section>

      <Section aria-labelledby="surfaces" className="border-t border-border-subtle">
        <Heading level={2} id="surfaces" className="mb-6">
          Surfaces, breadcrumbs, avatar slot
        </Heading>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <Card>
              <Heading level={3}>Card</Heading>
              <p className="mt-2 text-text-secondary">
                Surface-1 with a subtle border and 16 px radius.
              </p>
            </Card>
            <Card interactive>
              <Heading level={3}>Interactive card</Heading>
              <p className="mt-2 text-text-secondary">Hover shifts the border and surface.</p>
            </Card>
            <Divider />
            <Breadcrumbs
              items={[
                { label: "About", href: "/about" },
                { label: "Experience" },
                { label: "Case study" },
              ]}
            />
          </div>
          <AvatarSlot decorative monogram="VS" className="lg:max-w-xs" />
        </div>
      </Section>
    </>
  );
}
