import { describe, expect, it } from "vitest";
import {
  about,
  experiences,
  isResearchAvailable,
  projects,
  research,
  selectExperiences,
  selectProjects,
  selectSocialLinks,
  selectTimeline,
  site,
  socialLinks,
} from "@/content";
import { devPlaceholderExperiences } from "@/content/experience";
import { formatDateRange, formatYearMonth } from "@/lib/format";

describe("project selection", () => {
  it("includes development placeholders outside production", () => {
    const visible = selectProjects(projects, { production: false });
    expect(visible.length).toBe(projects.length);
  });

  it("never includes placeholders or unconfirmed entries in production", () => {
    const prod = selectProjects(projects, { production: true });
    expect(prod.map((p) => p.slug)).toEqual(["careeros", "talent-risk", "mirage-money"]);

    const base = projects[0]!;
    const placeholder = { ...base, slug: "ph", placeholder: true };
    const unpublished = { ...base, slug: "unpub", published: false };
    const unconfirmed = { ...base, slug: "unconf", readinessConfirmed: false };
    expect(
      selectProjects([...projects, placeholder, unpublished, unconfirmed], {
        production: true,
      }).map((p) => p.slug),
    ).toEqual(["careeros", "talent-risk", "mirage-money"]);
  });

  it("orders entries and filters unpublished ones in production", () => {
    const base = projects[0]!;
    const ready = {
      ...base,
      placeholder: false,
      published: true,
      readinessConfirmed: true,
      contributions: ["Real contribution"],
      links: { github: "https://github.com/example/ready" },
    };
    const draft = { ...ready, slug: "draft", published: false };
    const second = { ...ready, slug: "second", order: 5 };
    const first = { ...ready, slug: "first", order: 2 };
    const result = selectProjects([second, draft, first], { production: true });
    expect(result.map((p) => p.slug)).toEqual(["first", "second"]);
  });
});

describe("social links", () => {
  it("returns only profiles that have a configured URL", () => {
    const footer = selectSocialLinks(socialLinks, "footer");
    const ids = footer.map((link) => link.id);
    expect(ids).toContain("github");
    expect(ids).toContain("linkedin");
    expect(ids).toContain("email");
    // Instagram and X have no URL yet, so no empty icon is produced.
    expect(ids).not.toContain("instagram");
    expect(ids).not.toContain("x");
    expect(footer.every((link) => link.url.length > 0)).toBe(true);
  });

  it("respects placement", () => {
    const header = selectSocialLinks(socialLinks, "header").map((link) => link.id);
    expect(header).toEqual(["github", "linkedin"]);
  });
});

describe("site content", () => {
  it("matches the confirmed decisions", () => {
    expect(site.siteName).toBe("Vaibhav Sahu");
    expect(site.availabilityText).toBe("Open to Full-Time Opportunities and Internships");
    expect(site.intro.placeholder).toBe(false);
    expect(site.avatar.src).toBe("/avatar/portrait.webp");
  });

  it("does not expose a phone number in the site configuration", () => {
    expect(JSON.stringify(site)).not.toMatch(/\+?\d[\d\s-]{9,}/);
  });

  it("keeps research hidden until real details exist", () => {
    expect(research).toBeNull();
    expect(isResearchAvailable()).toBe(false);
  });

  it("starts with no experience case studies (Jobiffi arrives with verified content)", () => {
    expect(experiences).toEqual([]);
  });

  it("excludes placeholder experience and timeline entries in production", () => {
    expect(selectExperiences(devPlaceholderExperiences, { production: true })).toEqual([]);
    expect(selectExperiences(devPlaceholderExperiences, { production: false })).toHaveLength(1);
    expect(selectTimeline(about.timeline, { production: true, researchAvailable: false })).toEqual(
      [],
    );
  });

  it("formats YYYY-MM dates into readable month and year ranges", () => {
    expect(formatYearMonth("2026-05")).toBe("May 2026");
    expect(formatDateRange("2026-05", "2026-07")).toBe("May 2026 – July 2026");
  });
});
