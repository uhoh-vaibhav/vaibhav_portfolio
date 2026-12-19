import { describe, expect, it } from "vitest";
import type { AboutContent, Experience, Project, SiteConfig, SkillGroup } from "@/content/schemas";
import { evaluateLaunchGate, type LaunchGateInput } from "@/lib/launch-gate";

const readySite: SiteConfig = {
  siteName: "Vaibhav Sahu",
  designation: "Backend-focused Full-Stack Developer",
  intro: {
    text: "Backend-focused full-stack engineer building reliable APIs and web applications.",
    placeholder: false,
  },
  availabilityText: "Open to Full-Time Opportunities and Internships",
  publicEmail: "vaibhavsahu8840@gmail.com",
  resume: {
    path: "/resume/Vaibhav-Sahu-Resume.pdf",
    downloadName: "Vaibhav-Sahu-Resume.pdf",
    label: "Download Resume",
  },
  avatar: { decorative: true },
};

const readyAbout: AboutContent = {
  summary: "Verified bio summary.",
  summaryPlaceholder: false,
  interests: ["Backend development"],
  timeline: [
    {
      id: "jobiffi",
      period: "May 2026 – July 2026",
      title: "Internship at Jobiffi",
      context: "Completed",
      description: "Contributed to backend APIs and authentication.",
      kind: "internship",
      placeholder: false,
    },
  ],
  certifications: [],
  achievements: [],
};

const readySkills: SkillGroup[] = [{ name: "Backend", items: [{ label: "Node.js" }] }];

const readyJobiffi: Experience = {
  slug: "jobiffi",
  organization: "Jobiffi",
  roleTitle: "Backend Developer Intern",
  type: "internship",
  startDate: "2026-05",
  endDate: "2026-07",
  status: "completed",
  overview: "Contributed to backend services and authentication.",
  technologies: ["Node.js", "Express", "MongoDB Atlas"],
  responsibilities: ["Contributed to REST API endpoints."],
  contributions: ["Integrated Google OAuth sign-in."],
  challenges: ["Handling auth error states cleanly."],
  learnings: ["Designing predictable validation boundaries."],
  placeholder: false,
};

function makeProject(index: number, overrides: Partial<Project> = {}): Project {
  return {
    slug: `project-${index}`,
    title: `Project ${index}`,
    summary: `Summary for project ${index}.`,
    status: "completed",
    context: "personal",
    category: "backend",
    tags: ["Node.js"],
    year: 2026,
    featured: true,
    order: index,
    problem: "Problem statement.",
    solution: "Solution statement.",
    contributions: ["Implemented core API and tests."],
    links: { github: `https://github.com/uhoh-vaibhav/project-${index}` },
    published: true,
    placeholder: false,
    readinessConfirmed: true,
    ...overrides,
  };
}

function makeInput(overrides: Partial<LaunchGateInput> = {}): LaunchGateInput {
  return {
    site: readySite,
    about: readyAbout,
    projects: [makeProject(1), makeProject(2), makeProject(3)],
    experiences: [readyJobiffi],
    research: null,
    skillGroups: readySkills,
    resumeExists: true,
    ...overrides,
  };
}

describe("evaluateLaunchGate (Gate 1)", () => {
  it("passes cleanly with 3 ready projects, Jobiffi experience, skills and resume", () => {
    const result = evaluateLaunchGate(makeInput());
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.summary.validProjects).toBe(3);
  });

  it("passes with a non-blocking warning when 2 projects are ready", () => {
    const result = evaluateLaunchGate(makeInput({ projects: [makeProject(1), makeProject(2)] }));
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toHaveLength(1);
    expect(result.summary.validProjects).toBe(2);
  });

  it("fails with 0 or 1 ready projects", () => {
    expect(evaluateLaunchGate(makeInput({ projects: [] })).ok).toBe(false);
    expect(evaluateLaunchGate(makeInput({ projects: [makeProject(1)] })).ok).toBe(false);
  });

  it("rejects placeholder projects and never counts them", () => {
    const result = evaluateLaunchGate(
      makeInput({
        projects: [
          makeProject(1),
          makeProject(2, { placeholder: true }),
          makeProject(3, { placeholder: true }),
        ],
      }),
    );
    expect(result.ok).toBe(false);
    expect(result.summary.validProjects).toBe(1);
  });

  it("rejects Jobiffi if supplied as a project and refuses to count it", () => {
    const result = evaluateLaunchGate(
      makeInput({
        projects: [makeProject(1), makeProject(2, { slug: "jobiffi", title: "Jobiffi" })],
      }),
    );
    expect(result.ok).toBe(false);
    expect(result.summary.validProjects).toBe(1);
    expect(result.errors.some((e) => e.includes("Jobiffi"))).toBe(true);
  });

  it("fails when the resume PDF is missing", () => {
    const result = evaluateLaunchGate(makeInput({ resumeExists: false }));
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("Resume PDF"))).toBe(true);
  });

  it("fails when Jobiffi experience or required pre-launch fields are missing", () => {
    expect(evaluateLaunchGate(makeInput({ experiences: [] })).ok).toBe(false);
    expect(
      evaluateLaunchGate(
        makeInput({
          experiences: [{ ...readyJobiffi, roleTitle: undefined, challenges: [] }],
        }),
      ).ok,
    ).toBe(false);
  });

  it("fails when intro, about summary or skills remain incomplete", () => {
    expect(
      evaluateLaunchGate(
        makeInput({ site: { ...readySite, intro: { text: "Pending", placeholder: true } } }),
      ).ok,
    ).toBe(false);
    expect(
      evaluateLaunchGate(makeInput({ about: { ...readyAbout, summaryPlaceholder: true } })).ok,
    ).toBe(false);
    expect(
      evaluateLaunchGate(makeInput({ skillGroups: [{ name: "Backend", items: [] }] })).ok,
    ).toBe(false);
  });
});
