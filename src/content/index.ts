import { about } from "./about";
import { devPlaceholderExperiences, experiences } from "./experience";
import { projects } from "./projects";
import { research } from "./research";
import type {
  Achievement,
  Certification,
  Experience,
  Project,
  SocialLink,
  TimelineEntry,
} from "./schemas";
import { site } from "./site";
import { skillGroups } from "./skills";
import { socialLinks } from "./socials";

export { about, experiences, projects, research, site, skillGroups, socialLinks };

function isProductionBuild(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Production never shows placeholders or unconfirmed entries; development shows everything so
 * the layout can be built before real content exists (spec 8.7, decision 25).
 */
export function selectProjects(all: Project[], options: { production: boolean }): Project[] {
  const visible = options.production
    ? all.filter((p) => p.published && !p.placeholder && p.readinessConfirmed)
    : all;
  return [...visible].sort((a, b) => a.order - b.order);
}

export function getProjects(): Project[] {
  return selectProjects(projects, { production: isProductionBuild() });
}

export function getFeaturedProjects(limit = 3): Project[] {
  return getProjects()
    .filter((p) => p.featured)
    .slice(0, limit);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  prev: Project | null;
  next: Project | null;
} {
  const list = getProjects();
  const index = list.findIndex((p) => p.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? (list[index - 1] ?? null) : null,
    next: index < list.length - 1 ? (list[index + 1] ?? null) : null,
  };
}

/**
 * Production includes only verified, non-placeholder experience case studies.
 * Development falls back to the Jobiffi scaffold when verified copy is not yet supplied.
 */
export function selectExperiences(
  all: Experience[],
  options: { production: boolean },
): Experience[] {
  return options.production ? all.filter((e) => !e.placeholder) : all;
}

export function getExperiences(): Experience[] {
  const production = isProductionBuild();
  if (production) return selectExperiences(experiences, { production: true });
  return selectExperiences(experiences.length > 0 ? experiences : devPlaceholderExperiences, {
    production: false,
  });
}

export function getExperience(slug: string): Experience | undefined {
  return getExperiences().find((e) => e.slug === slug);
}

export function selectTimeline(
  entries: TimelineEntry[],
  options: { production: boolean; researchAvailable: boolean },
): TimelineEntry[] {
  const filtered = options.production ? entries.filter((entry) => !entry.placeholder) : entries;
  if (!options.researchAvailable || !research) return filtered;
  return [
    ...filtered,
    {
      id: "ieee-publication",
      period: "2026",
      title: research.title,
      context: `${research.conference} · Published in IEEE Xplore`,
      description: research.authorshipNote ?? "Peer-reviewed publication in IEEE Xplore.",
      kind: "publication",
      href: "/research",
      placeholder: false,
    },
  ];
}

export function getTimeline(): TimelineEntry[] {
  return selectTimeline(about.timeline, {
    production: isProductionBuild(),
    researchAvailable: isResearchAvailable(),
  });
}

export function selectCertifications(
  entries: Certification[],
  options: { production: boolean },
): Certification[] {
  return options.production ? entries.filter((entry) => !entry.placeholder) : entries;
}

export function selectAchievements(
  entries: Achievement[],
  options: { production: boolean },
): Achievement[] {
  return options.production ? entries.filter((entry) => !entry.placeholder) : entries;
}

export function getNonEmptySkillGroups() {
  return skillGroups.filter((group) => group.items.length > 0);
}

/** Only profiles with a configured URL are returned: never an empty icon or dead link. */
export function selectSocialLinks(
  all: SocialLink[],
  placement: SocialLink["placements"][number],
): (SocialLink & { url: string })[] {
  return all.filter(
    (link): link is SocialLink & { url: string } =>
      Boolean(link.url) && link.placements.includes(placement),
  );
}

export function getSocialLinks(placement: SocialLink["placements"][number]) {
  return selectSocialLinks(socialLinks, placement);
}

export function isResearchAvailable(): boolean {
  return research !== null;
}
