import { ButtonLink } from "@/components/ui/button";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Section, SectionHeader } from "@/components/ui/section";
import type { Project } from "@/content/schemas";
import { ProjectShowcase } from "./project-showcase";

/**
 * Featured projects band on Home (FR-02, spec 9.1): up to three alternating showcases.
 * Hidden when no projects exist in the active build.
 */
export function FeaturedProjects({ projects }: { projects: Project[] }) {
  const featured = projects.slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <Section width="wide" aria-labelledby="featured-projects-heading">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
        <SectionHeader
          id="featured-projects-heading"
          eyebrow="01 // selected work"
          title="Featured projects"
          description="Independently owned systems and applications, labeled with their true build state."
          className="mb-0 sm:mb-0"
        />
        <ButtonLink href="/projects" variant="ghost" size="md">
          All projects
          <ArrowRightIcon className="size-[1.1em]" />
        </ButtonLink>
      </div>

      <div className="space-y-16 sm:space-y-24">
        {featured.map((project, index) => (
          <ProjectShowcase
            key={project.slug}
            project={project}
            reverse={index % 2 === 1}
            index={index}
          />
        ))}
      </div>
    </Section>
  );
}
