import { Reveal } from "@/components/motion/reveal";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Section, SectionHeader } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import type { SkillGroup as SkillGroupData } from "@/content/schemas";

/**
 * Single capability group: heading + plain technology labels, never ratings or bars (CR-08).
 */
export function SkillGroup({ group }: { group: SkillGroupData }) {
  if (group.items.length === 0) return null;

  return (
    <Card className="h-full">
      <Heading level={3} visual="h4">
        {group.name}
      </Heading>
      <ul className="mt-4 flex flex-wrap gap-2">
        {group.items.map((item) => (
          <li key={item.label}>
            <Tag>{item.label}</Tag>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/**
 * Technical expertise grid (spec 9.1, 9.2, 9.9): 1 col mobile, 2 tablet, 3 desktop.
 * Groups with no items are omitted; in production, an empty list hides the section.
 */
export function SkillsSection({
  groups,
  eyebrow = "02 // technical expertise",
  title = "Capabilities and stack",
  description = "Core backend, full-stack, data and infrastructure areas organized by domain.",
  showDevPlaceholder = false,
}: {
  groups: SkillGroupData[];
  eyebrow?: string;
  title?: string;
  description?: string;
  showDevPlaceholder?: boolean;
}) {
  const nonEmpty = groups.filter((group) => group.items.length > 0);

  if (nonEmpty.length === 0 && !showDevPlaceholder) {
    return null;
  }

  return (
    <Section aria-labelledby="skills-heading" className="border-t border-border-subtle">
      <SectionHeader
        id="skills-heading"
        eyebrow={eyebrow}
        title={title}
        description={description}
      />

      {nonEmpty.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {nonEmpty.map((group, index) => (
            <Reveal key={group.name} delay={Math.min(index, 4) * 0.06} className="h-full">
              <SkillGroup group={group} />
            </Reveal>
          ))}
        </div>
      ) : (
        <Callout title="Skills list pending confirmation (dev placeholder)">
          Add confirmed technology labels in <code>src/content/skills.ts</code>. Categories with no
          items are automatically omitted in production, and ratings or percentages are rejected by
          the schema.
        </Callout>
      )}
    </Section>
  );
}
