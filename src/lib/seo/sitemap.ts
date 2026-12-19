import type { MetadataRoute } from "next";
import { selectExperiences, selectProjects } from "@/content";
import type { Experience, Project } from "@/content/schemas";

type BuildSitemapInput = {
  siteUrl: URL;
  projects: Project[];
  experiences: Experience[];
  researchAvailable: boolean;
  lastModified?: Date;
};

/**
 * Generates sitemap entries for published, indexable routes only (spec 12.4, 18).
 * Excludes the resume PDF, `/api/contact`, `/experience` redirect, `/dev/*` and 404.
 */
export function buildSitemapEntries({
  siteUrl,
  projects,
  experiences,
  researchAvailable,
  lastModified = new Date(),
}: BuildSitemapInput): MetadataRoute.Sitemap {
  const origin = siteUrl.origin;
  const entries: MetadataRoute.Sitemap = [
    { url: `${origin}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${origin}/about`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/projects`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/contact`, lastModified, changeFrequency: "yearly", priority: 0.7 },
  ];

  for (const project of selectProjects(projects, { production: true })) {
    entries.push({
      url: `${origin}/projects/${project.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const exp of selectExperiences(experiences, { production: true })) {
    entries.push({
      url: `${origin}/experience/${exp.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  if (researchAvailable) {
    entries.push({
      url: `${origin}/research`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.7,
    });
  }

  return entries;
}
