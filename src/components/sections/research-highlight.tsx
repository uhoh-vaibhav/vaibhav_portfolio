import { Reveal } from "@/components/motion/reveal";
import { Section, SectionHeader } from "@/components/ui/section";
import type { Research } from "@/content/schemas";
import { ResearchCard } from "./research-card";

/**
 * Research highlight band on Home (FR-02, FR-06, spec 11.4).
 * Completely omitted when `research` is null.
 */
export function ResearchHighlight({ research }: { research: Research | null }) {
  if (!research) return null;

  return (
    <Section aria-labelledby="research-heading" className="section-band">
      <SectionHeader
        id="research-heading"
        eyebrow="04 // research"
        title="Published research"
        description="Peer-reviewed work indexed in IEEE Xplore."
      />
      <Reveal>
        <ResearchCard research={research} />
      </Reveal>
    </Section>
  );
}
