import type { MetadataRoute } from "next";

/**
 * Generates robots.txt (spec 12.3, 12.4, 18): allows crawling across content and does NOT block
 * the resume PDF so search engines can inspect its `X-Robots-Tag: noindex` response header.
 */
export function buildRobots(siteUrl: URL): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dev/"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
