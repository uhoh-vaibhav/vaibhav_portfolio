import { describe, expect, it } from "vitest";
import { site, socialLinks } from "@/content";
import type { Experience, Project, Research } from "@/content/schemas";
import {
  buildPageMetadata,
  clampDescription,
  MAX_META_DESCRIPTION_LENGTH,
} from "@/lib/seo/metadata";
import { buildRobots } from "@/lib/seo/robots";
import { buildSitemapEntries } from "@/lib/seo/sitemap";
import {
  buildBreadcrumbJsonLd,
  buildPersonJsonLd,
  buildScholarlyArticleJsonLd,
} from "@/lib/seo/structured-data";

const siteUrl = new URL("https://vaibhavsahu.dev");

const sampleProject: Project = {
  slug: "api-gateway",
  title: "API Gateway",
  summary: "Lightweight reverse proxy and rate limiter.",
  status: "completed",
  context: "personal",
  category: "backend",
  tags: ["Node.js"],
  year: 2026,
  featured: true,
  order: 1,
  problem: "Problem.",
  solution: "Solution.",
  contributions: ["Built routing engine."],
  links: { github: "https://github.com/uhoh-vaibhav/api-gateway" },
  published: true,
  placeholder: false,
  readinessConfirmed: true,
};

const sampleExperience: Experience = {
  slug: "jobiffi",
  organization: "Jobiffi",
  roleTitle: "Backend Developer Intern",
  type: "internship",
  startDate: "2026-05",
  endDate: "2026-07",
  status: "completed",
  overview: "Internship overview.",
  technologies: ["Node.js"],
  responsibilities: ["API endpoints"],
  contributions: ["OAuth integration"],
  challenges: ["Validation"],
  learnings: ["Clean boundaries"],
  placeholder: false,
};

const sampleResearch: Research = {
  title: "Verified Paper Title",
  conference: "IEEE CI2A 2026",
  status: "published-ieee-xplore",
  xploreUrl: "https://ieeexplore.ieee.org/document/9999999",
  doi: "10.1109/CI2A.2026.9999999",
  summary: "Short summary.",
  keywords: ["Security"],
};

describe("SEO metadata helpers", () => {
  it("clamps long descriptions cleanly within 155 characters", () => {
    const longText = "word ".repeat(50);
    const clamped = clampDescription(longText);
    expect(clamped.length).toBeLessThanOrEqual(MAX_META_DESCRIPTION_LENGTH);
    expect(clamped.endsWith("…")).toBe(true);
  });

  it("builds canonical, Open Graph and X card metadata", () => {
    const meta = buildPageMetadata({
      title: "About",
      path: "/about",
      description: "Background and skills.",
    });
    expect(meta.alternates?.canonical).toBe("/about");
    expect(meta.openGraph?.images).toEqual([
      expect.objectContaining({ url: "/opengraph-image", width: 1200, height: 630 }),
    ]);
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });
});

describe("sitemap and robots", () => {
  it("includes only published, indexable routes and omits resume/api/dev/unconfigured research", () => {
    const draftProject = { ...sampleProject, slug: "draft", published: false };
    const placeholderProject = { ...sampleProject, slug: "ph", placeholder: true };
    const withoutResearch = buildSitemapEntries({
      siteUrl,
      projects: [sampleProject, draftProject, placeholderProject],
      experiences: [sampleExperience],
      researchAvailable: false,
    }).map((e) => e.url);

    expect(withoutResearch).toEqual([
      "https://vaibhavsahu.dev/",
      "https://vaibhavsahu.dev/about",
      "https://vaibhavsahu.dev/projects",
      "https://vaibhavsahu.dev/contact",
      "https://vaibhavsahu.dev/projects/api-gateway",
      "https://vaibhavsahu.dev/experience/jobiffi",
    ]);

    const withResearch = buildSitemapEntries({
      siteUrl,
      projects: [sampleProject],
      experiences: [sampleExperience],
      researchAvailable: true,
    }).map((e) => e.url);
    expect(withResearch).toContain("https://vaibhavsahu.dev/research");
  });

  it("allows crawling including the resume PDF and references the sitemap", () => {
    const robots = buildRobots(siteUrl);
    expect(robots.sitemap).toBe("https://vaibhavsahu.dev/sitemap.xml");
    expect(robots.rules).toMatchObject({
      allow: "/",
      disallow: ["/api/", "/dev/"],
    });
  });
});

describe("structured data (JSON-LD)", () => {
  it("emits Person with profile URLs and strictly omits email and phone", () => {
    const person = buildPersonJsonLd({ siteUrl, site, socials: socialLinks }) as Record<
      string,
      unknown
    >;
    expect(person["@type"]).toBe("Person");
    expect(person.name).toBe("Vaibhav Sahu");
    expect(person.email).toBeUndefined();
    expect(person.telephone).toBeUndefined();
    expect(person.sameAs).toEqual([
      "https://github.com/uhoh-vaibhav",
      "https://www.linkedin.com/in/vaibhav-sahu8840",
    ]);
  });

  it("builds BreadcrumbList items with 1-based positions", () => {
    const breadcrumbs = buildBreadcrumbJsonLd({
      siteUrl,
      items: [
        { name: "Projects", path: "/projects" },
        { name: "API Gateway", path: "/projects/api-gateway" },
      ],
    });
    expect(breadcrumbs.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Projects",
        item: "https://vaibhavsahu.dev/projects",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "API Gateway",
        item: "https://vaibhavsahu.dev/projects/api-gateway",
      },
    ]);
  });

  it("emits ScholarlyArticle only when research exists", () => {
    expect(
      buildScholarlyArticleJsonLd({ siteUrl, research: null, authorName: site.siteName }),
    ).toBeNull();

    const article = buildScholarlyArticleJsonLd({
      siteUrl,
      research: sampleResearch,
      authorName: site.siteName,
    });
    expect(article).toMatchObject({
      "@type": "ScholarlyArticle",
      headline: "Verified Paper Title",
      url: "https://vaibhavsahu.dev/research",
    });
  });
});
