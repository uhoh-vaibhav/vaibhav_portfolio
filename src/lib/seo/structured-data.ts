import type { Research, SiteConfig, SocialLink } from "@/content/schemas";

export type BreadcrumbInput = {
  name: string;
  path: string;
};

/**
 * Person structured data (spec 18, decision 7, spec 16):
 * includes name, jobTitle, canonical URL and HTTPS profile links (`sameAs`), while strictly
 * omitting phone numbers and email addresses.
 */
export function buildPersonJsonLd({
  siteUrl,
  site,
  socials,
}: {
  siteUrl: URL;
  site: SiteConfig;
  socials: SocialLink[];
}) {
  const sameAs = socials
    .map((link) => link.url)
    .filter((url): url is string => Boolean(url && url.startsWith("https://")));

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.siteName,
    jobTitle: site.designation,
    url: siteUrl.origin,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/** BreadcrumbList structured data for project and experience detail pages (spec 18). */
export function buildBreadcrumbJsonLd({
  siteUrl,
  items,
}: {
  siteUrl: URL;
  items: BreadcrumbInput[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: new URL(item.path, siteUrl).toString(),
    })),
  };
}

/**
 * ScholarlyArticle structured data for Research (spec 18): emitted ONLY when verified IEEE
 * Xplore publication details exist (`research !== null`).
 */
export function buildScholarlyArticleJsonLd({
  siteUrl,
  research,
  authorName,
}: {
  siteUrl: URL;
  research: Research | null;
  authorName: string;
}) {
  if (!research) return null;

  const sameAs = [research.xploreUrl, ...(research.doi ? [`https://doi.org/${research.doi}`] : [])];

  return {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: research.title,
    url: new URL("/research", siteUrl).toString(),
    sameAs,
    isPartOf: {
      "@type": "PublicationEvent",
      name: research.conference,
    },
    author: {
      "@type": "Person",
      name: authorName,
      url: siteUrl.origin,
    },
    ...(research.summary ? { abstract: research.summary } : {}),
    ...(research.keywords && research.keywords.length > 0 ? { keywords: research.keywords } : {}),
  };
}
