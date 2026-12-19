import type { Metadata } from "next";
import { site } from "@/content";

export const MAX_META_DESCRIPTION_LENGTH = 155;

type PageMetadataInput = {
  /** Omit on Home to use the layout default title. */
  title?: string;
  description: string;
  path: string;
  noIndex?: boolean;
};

/**
 * Truncates descriptions cleanly at a word boundary when needed so every route stays within
 * the 155-character guideline (spec 18).
 */
export function clampDescription(text: string, maxLength = MAX_META_DESCRIPTION_LENGTH): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const slice = normalized.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`;
}

/**
 * Generates consistent per-route Metadata with canonical URL, Open Graph and X card tags
 * (spec 18, FR-13). Never embeds phone numbers.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const safeDescription = clampDescription(description);
  const fullTitle = title
    ? `${title} | ${site.siteName}`
    : `${site.siteName} | ${site.designation}`;

  return {
    ...(title ? { title } : {}),
    description: safeDescription,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title: fullTitle,
      description: safeDescription,
      siteName: site.siteName,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${site.siteName} — ${site.designation}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: safeDescription,
      images: ["/opengraph-image"],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
