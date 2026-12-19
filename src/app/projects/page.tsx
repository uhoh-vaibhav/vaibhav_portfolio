import type { Metadata } from "next";
import { ProjectShowcase } from "@/components/sections/project-showcase";
import { Callout } from "@/components/ui/callout";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { getProjects, site } from "@/content";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Projects",
  path: "/projects",
  description: `Independently owned software projects by ${site.siteName}, with honest build statuses.`,
});

export default function ProjectsPage() {
  const visibleProjects = getProjects();

  return (
    <>
      <PageHeader
        eyebrow="// projects"
        title="Projects"
        description="Independently owned work, with honest status labels."
      />

      <Section width="wide" aria-label="Project list">
        {visibleProjects.length > 0 ? (
          <div className="space-y-16 sm:space-y-24">
            {visibleProjects.map((project, index) => (
              <ProjectShowcase
                key={project.slug}
                project={project}
                reverse={index % 2 === 1}
                index={index}
                headingLevel={2}
              />
            ))}
          </div>
        ) : (
          <Callout title="No published projects yet">
            Published, verified projects appear here automatically once they pass{" "}
            <code>docs/project-readiness-checklist.md</code>.
          </Callout>
        )}
      </Section>
    </>
  );
}
