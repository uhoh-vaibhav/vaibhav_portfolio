import type { MetadataRoute } from "next";
import { experiences, isResearchAvailable, projects } from "@/content";
import { buildSitemapEntries } from "@/lib/seo/sitemap";
import { resolveSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries({
    siteUrl: resolveSiteUrl(),
    projects,
    experiences,
    researchAvailable: isResearchAvailable(),
  });
}
