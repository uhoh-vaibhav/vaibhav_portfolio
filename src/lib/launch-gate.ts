import type {
  AboutContent,
  Experience,
  Project,
  Research,
  SiteConfig,
  SkillGroup,
} from "../content/schemas";

export type LaunchGateInput = {
  site: SiteConfig;
  about: AboutContent;
  projects: Project[];
  experiences: Experience[];
  research: Research | null;
  skillGroups: SkillGroup[];
  resumeExists: boolean;
};

export type LaunchGateResult = {
  ok: boolean;
  errors: string[];
  warnings: string[];
  summary: {
    validProjects: number;
    hasJobiffiExperience: boolean;
    hasResume: boolean;
    hasResearch: boolean;
  };
};

const PHONE_LIKE_PATTERN = /\+?\d[\d\s()-]{8,}\d/;

function isJobiffiProject(project: Project): boolean {
  const slug = project.slug.trim().toLowerCase();
  const title = project.title.trim().toLowerCase();
  return slug === "jobiffi" || slug.includes("jobiffi") || title.includes("jobiffi");
}

/**
 * Gate 1 validation (spec 19, decision 25, CR-01..CR-09).
 * Pure function so both the CLI script and Vitest unit tests execute identical rules.
 */
export function evaluateLaunchGate(input: LaunchGateInput): LaunchGateResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (input.site.intro.placeholder || input.site.intro.text.trim().length === 0) {
    errors.push("Site introduction in src/content/site.ts is still a placeholder.");
  }

  if (input.about.summaryPlaceholder || input.about.summary.trim().length === 0) {
    errors.push("About summary in src/content/about.ts is still a placeholder.");
  }

  const hasSkillItem = input.skillGroups.some((group) => group.items.length > 0);
  if (!hasSkillItem) {
    errors.push("Skills in src/content/skills.ts have no entries.");
  }

  const realTimeline = input.about.timeline.filter((entry) => !entry.placeholder);
  if (realTimeline.length === 0) {
    errors.push("About timeline has no non-placeholder entries in src/content/about.ts.");
  }

  const jobiffiMistakenAsProject = input.projects.filter(isJobiffiProject);
  if (jobiffiMistakenAsProject.length > 0) {
    errors.push(
      "Jobiffi must live under src/content/experience and never be counted or listed as a project.",
    );
  }

  const publishedWithPlaceholder = input.projects.filter(
    (project) => project.published && project.placeholder,
  );
  if (publishedWithPlaceholder.length > 0) {
    errors.push(
      `Placeholder projects cannot be published: ${publishedWithPlaceholder.map((p) => p.slug).join(", ")}.`,
    );
  }

  const unreadyPublished = input.projects.filter(
    (project) =>
      project.published &&
      !project.placeholder &&
      (!project.readinessConfirmed || !project.links.github || project.contributions.length < 1),
  );
  if (unreadyPublished.length > 0) {
    errors.push(
      `Published projects missing readiness confirmation, GitHub URL or contributions: ${unreadyPublished
        .map((p) => p.slug)
        .join(", ")}.`,
    );
  }

  const eligibleProjects = input.projects.filter(
    (project) =>
      !isJobiffiProject(project) &&
      project.published &&
      !project.placeholder &&
      project.readinessConfirmed &&
      Boolean(project.links.github) &&
      project.contributions.length >= 1,
  );

  if (eligibleProjects.length < 2) {
    errors.push(
      `At least 2 published, readiness-confirmed projects are required for Gate 1 (found ${eligibleProjects.length}).`,
    );
  } else if (eligibleProjects.length === 2) {
    warnings.push(
      "Only 2 verified projects published (3 targeted). Keep the documented plan for the 3rd project in repository roadmap docs.",
    );
  }

  const jobiffiExperience = input.experiences.find(
    (entry) => entry.slug === "jobiffi" && !entry.placeholder,
  );
  if (!jobiffiExperience) {
    errors.push(
      "Verified Jobiffi case study is missing from src/content/experience/index.ts (`experiences`).",
    );
  } else {
    const missingFields: string[] = [];
    if (!jobiffiExperience.roleTitle) missingFields.push("roleTitle");
    if (jobiffiExperience.responsibilities.length === 0) missingFields.push("responsibilities");
    if (jobiffiExperience.contributions.length === 0) missingFields.push("contributions");
    if (jobiffiExperience.challenges.length === 0) missingFields.push("challenges");
    if (jobiffiExperience.learnings.length === 0) missingFields.push("learnings");
    if (missingFields.length > 0) {
      errors.push(
        `Jobiffi case study is missing required pre-launch fields: ${missingFields.join(", ")}.`,
      );
    }
  }

  if (!input.resumeExists) {
    errors.push(`Resume PDF not found at public${input.site.resume.path}.`);
  }

  if (PHONE_LIKE_PATTERN.test(JSON.stringify(input.site))) {
    errors.push("Site configuration must not contain a phone number (spec NFR-05).");
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    summary: {
      validProjects: eligibleProjects.length,
      hasJobiffiExperience: Boolean(jobiffiExperience),
      hasResume: input.resumeExists,
      hasResearch: input.research !== null,
    },
  };
}
