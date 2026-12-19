import type {
  AboutContent,
  Experience,
  Project,
  Research,
  SiteConfig,
  SocialLink,
} from "../content/schemas";
import { publicFileExists } from "./public-files";

export type LinkCheckInput = {
  site: SiteConfig;
  about: AboutContent;
  projects: Project[];
  experiences: Experience[];
  research: Research | null;
  socials: SocialLink[];
  publicDir?: string;
};

const STATIC_ROUTES = new Set([
  "/",
  "/about",
  "/about#experience",
  "/projects",
  "/experience",
  "/contact",
]);

function isValidExternalHttps(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Validates internal routes, external URL formats and referenced public media paths across all
 * portfolio content modules (spec 19 Gate 1.7, spec 22).
 */
export function validatePortfolioLinks(input: LinkCheckInput): string[] {
  const errors: string[] = [];

  const validRoutes = new Set(STATIC_ROUTES);
  for (const p of input.projects) validRoutes.add(`/projects/${p.slug}`);
  for (const e of input.experiences) validRoutes.add(`/experience/${e.slug}`);
  if (input.experiences.some((e) => e.slug === "jobiffi")) {
    validRoutes.add("/experience/jobiffi");
  }
  if (input.research) validRoutes.add("/research");

  for (const item of input.about.timeline) {
    if (!item.placeholder && item.href && !validRoutes.has(item.href)) {
      errors.push(`Invalid timeline internal href "${item.href}" on "${item.id}".`);
    }
  }

  for (const link of input.socials) {
    if (!link.url) continue;
    if (link.id === "email") {
      if (!link.url.startsWith("mailto:")) {
        errors.push(`Social email link must start with mailto: (${link.url}).`);
      }
      continue;
    }
    if (!isValidExternalHttps(link.url)) {
      errors.push(`Social link "${link.id}" must be a valid https:// URL (${link.url}).`);
    }
  }

  for (const project of input.projects) {
    if (project.links.github && !isValidExternalHttps(project.links.github)) {
      errors.push(`Project "${project.slug}" github link is invalid.`);
    }
    if (project.links.live && !isValidExternalHttps(project.links.live)) {
      errors.push(`Project "${project.slug}" live link is invalid.`);
    }
    const assets = [
      project.media?.cover?.src,
      project.media?.diagram?.src,
      ...(project.media?.screenshots?.map((s) => s.src) ?? []),
    ].filter((s): s is string => Boolean(s));

    for (const asset of assets) {
      if (!publicFileExists(asset, input.publicDir)) {
        errors.push(`Project "${project.slug}" references missing public asset "${asset}".`);
      }
    }
  }

  for (const exp of input.experiences) {
    if (exp.publicLink && !isValidExternalHttps(exp.publicLink)) {
      errors.push(`Experience "${exp.slug}" publicLink is invalid.`);
    }
  }

  if (input.research) {
    if (!isValidExternalHttps(input.research.xploreUrl)) {
      errors.push("Research xploreUrl is not a valid https:// URL.");
    }
  }

  if (input.site.avatar.src && !publicFileExists(input.site.avatar.src, input.publicDir)) {
    errors.push(`Site avatar references missing public asset "${input.site.avatar.src}".`);
  }

  return errors;
}
