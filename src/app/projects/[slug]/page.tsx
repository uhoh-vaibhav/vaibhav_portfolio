import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { ProjectDetailTemplate } from "@/components/templates/project-detail-template";
import { getAdjacentProjects, getProject, getProjects } from "@/content";
import { loadProjectMdx } from "@/content/projects/mdx";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { resolveSiteUrl } from "@/lib/site-url";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project not found" };
  return buildPageMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const MdxBody = await loadProjectMdx(project.slug);
  const { prev, next } = getAdjacentProjects(project.slug);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd({
    siteUrl: resolveSiteUrl(),
    items: [
      { name: "Projects", path: "/projects" },
      { name: project.title, path: `/projects/${project.slug}` },
    ],
  });

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <ProjectDetailTemplate project={project} prev={prev} next={next} MdxBody={MdxBody} />
    </>
  );
}
