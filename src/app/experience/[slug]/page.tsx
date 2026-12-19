import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { ExperienceCaseStudyTemplate } from "@/components/templates/experience-case-study-template";
import { getExperience, getExperiences } from "@/content";
import { loadExperienceMdx } from "@/content/experience/mdx";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { resolveSiteUrl } from "@/lib/site-url";

export const dynamicParams = false;

export function generateStaticParams() {
  return getExperiences().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getExperience(slug);
  if (!entry) return { title: "Experience not found" };
  return buildPageMetadata({
    title: `${entry.organization} — Experience`,
    description: `Contribution-level internship case study at ${entry.organization}.`,
    path: `/experience/${entry.slug}`,
  });
}

export default async function ExperienceCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getExperience(slug);
  if (!entry) notFound();

  const MdxBody = await loadExperienceMdx(entry.slug);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd({
    siteUrl: resolveSiteUrl(),
    items: [
      { name: "About", path: "/about" },
      { name: "Experience", path: "/about#experience" },
      { name: entry.organization, path: `/experience/${entry.slug}` },
    ],
  });

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      <ExperienceCaseStudyTemplate entry={entry} MdxBody={MdxBody} />
    </>
  );
}
