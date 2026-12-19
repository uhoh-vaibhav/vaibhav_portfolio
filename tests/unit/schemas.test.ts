import { describe, expect, it } from "vitest";
import {
  experienceSchema,
  projectSchema,
  researchSchema,
  skillsSchema,
  socialLinkSchema,
} from "@/content/schemas";

const validExperience = {
  slug: "jobiffi",
  organization: "Jobiffi",
  type: "internship",
  startDate: "2026-05",
  endDate: "2026-07",
  status: "completed",
  overview: "Internship overview.",
  technologies: ["Node.js", "Express"],
};

const validProject = {
  slug: "sample-project",
  title: "Sample",
  summary: "One line summary.",
  status: "completed",
  context: "personal",
  category: "backend",
  tags: ["Node.js"],
  year: 2026,
  featured: false,
  order: 1,
  problem: "Problem.",
  solution: "Solution.",
  contributions: ["Designed the API"],
  links: { github: "https://github.com/example/sample" },
  published: true,
  placeholder: false,
  readinessConfirmed: true,
};

describe("experience schema (confidentiality guardrails)", () => {
  it("accepts a valid contribution-level case study", () => {
    expect(experienceSchema.safeParse(validExperience).success).toBe(true);
  });

  it.each([
    ["repoUrl", "https://github.com/company/private"],
    ["githubUrl", "https://github.com/company/private"],
    ["liveUrl", "https://example.com"],
    ["screenshots", [{ src: "/x.png", alt: "x" }]],
    ["diagram", { src: "/x.png", alt: "x" }],
    ["somethingUnknown", true],
  ])("rejects the forbidden or unknown field %s", (field, value) => {
    const result = experienceSchema.safeParse({ ...validExperience, [field]: value });
    expect(result.success).toBe(false);
  });

  it("rejects an end date before the start date", () => {
    const result = experienceSchema.safeParse({
      ...validExperience,
      startDate: "2026-08",
      endDate: "2026-07",
    });
    expect(result.success).toBe(false);
  });

  it("only allows the internship type and completed status", () => {
    expect(experienceSchema.safeParse({ ...validExperience, type: "product" }).success).toBe(false);
    expect(experienceSchema.safeParse({ ...validExperience, status: "ongoing" }).success).toBe(
      false,
    );
  });
});

describe("skills schema (no ratings)", () => {
  it("accepts categories with labels", () => {
    expect(
      skillsSchema.safeParse([{ name: "Backend", items: [{ label: "Node.js" }] }]).success,
    ).toBe(true);
  });

  it.each(["level", "rating", "percent", "proficiency"])("rejects a %s field", (field) => {
    const result = skillsSchema.safeParse([
      { name: "Backend", items: [{ label: "Node.js", [field]: 90 }] },
    ]);
    expect(result.success).toBe(false);
  });
});

describe("project schema", () => {
  it("accepts a fully ready published project", () => {
    expect(projectSchema.safeParse(validProject).success).toBe(true);
  });

  it("requires a public GitHub link, a contribution and readiness confirmation to publish", () => {
    expect(projectSchema.safeParse({ ...validProject, links: {} }).success).toBe(false);
    expect(projectSchema.safeParse({ ...validProject, contributions: [] }).success).toBe(false);
    expect(projectSchema.safeParse({ ...validProject, readinessConfirmed: false }).success).toBe(
      false,
    );
  });

  it("allows incomplete entries while they are drafts or placeholders", () => {
    expect(
      projectSchema.safeParse({ ...validProject, published: false, links: {}, contributions: [] })
        .success,
    ).toBe(true);
    expect(
      projectSchema.safeParse({ ...validProject, placeholder: true, links: {}, contributions: [] })
        .success,
    ).toBe(true);
  });

  it("limits the summary to 160 characters and requires kebab-case slugs", () => {
    expect(projectSchema.safeParse({ ...validProject, summary: "x".repeat(161) }).success).toBe(
      false,
    );
    expect(projectSchema.safeParse({ ...validProject, slug: "Not Kebab" }).success).toBe(false);
  });

  it("rejects non-https repository links", () => {
    const result = projectSchema.safeParse({
      ...validProject,
      links: { github: "http://github.com/example/sample" },
    });
    expect(result.success).toBe(false);
  });
});

describe("social link schema", () => {
  const base = { label: "Profile", placements: ["footer"] };

  it("allows a profile with no URL yet (it will simply not render)", () => {
    expect(socialLinkSchema.safeParse({ ...base, id: "instagram" }).success).toBe(true);
  });

  it("requires https for profiles and mailto for email", () => {
    expect(
      socialLinkSchema.safeParse({ ...base, id: "github", url: "http://github.com/x" }).success,
    ).toBe(false);
    expect(
      socialLinkSchema.safeParse({ ...base, id: "github", url: "https://github.com/x" }).success,
    ).toBe(true);
    expect(socialLinkSchema.safeParse({ ...base, id: "email", url: "https://x.com" }).success).toBe(
      false,
    );
    expect(socialLinkSchema.safeParse({ ...base, id: "email", url: "mailto:a@b.co" }).success).toBe(
      true,
    );
  });
});

describe("research schema", () => {
  const valid = {
    title: "Exact title from IEEE Xplore",
    conference: "IEEE CI2A 2026",
    status: "published-ieee-xplore",
    xploreUrl: "https://ieeexplore.ieee.org/document/1234567",
  };

  it("accepts the required fields with optional details missing", () => {
    expect(researchSchema.safeParse(valid).success).toBe(true);
  });

  it("only accepts the official IEEE Xplore host", () => {
    expect(
      researchSchema.safeParse({ ...valid, xploreUrl: "https://example.com/paper" }).success,
    ).toBe(false);
  });

  it("validates DOI shape when provided", () => {
    expect(researchSchema.safeParse({ ...valid, doi: "10.1109/CI2A.2026.1234567" }).success).toBe(
      true,
    );
    expect(researchSchema.safeParse({ ...valid, doi: "not-a-doi" }).success).toBe(false);
  });
});
