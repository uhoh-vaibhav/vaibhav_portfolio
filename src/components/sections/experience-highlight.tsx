import { Reveal } from "@/components/motion/reveal";
import { Section, SectionHeader } from "@/components/ui/section";
import type { Experience } from "@/content/schemas";
import { ExperienceCard } from "./experience-card";

/**
 * Experience highlight section on Home (FR-02, spec 9.1).
 * Hidden if no experience entries are available.
 */
export function ExperienceHighlight({ experiences }: { experiences: Experience[] }) {
  if (experiences.length === 0) return null;

  return (
    <Section aria-labelledby="experience-heading" className="section-band">
      <SectionHeader
        id="experience-heading"
        eyebrow="03 // experience"
        title="Internship experience"
        description="Contribution-level overview of engineering work during my internship."
      />
      <div className="space-y-6">
        {experiences.map((entry, index) => (
          <Reveal key={entry.slug} delay={Math.min(index, 4) * 0.06}>
            <ExperienceCard experience={entry} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
