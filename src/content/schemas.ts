import { z } from "zod";

/**
 * Content schemas (spec section 11). All content is validated when the module is imported, so a
 * malformed entry fails the build instead of shipping a broken page. Objects are `.strict()`:
 * unknown fields are rejected on purpose (for example a `repoUrl` on an experience case study,
 * or a `level` / `rating` on a skill).
 */

const httpsUrl = z
  .url()
  .refine((value) => value.startsWith("https://"), { message: "Must be an https:// URL" });

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase kebab-case (letters, numbers, hyphens)");

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use YYYY-MM");

/* ---------------------------------------------------------------- Site config */

export const siteConfigSchema = z
  .object({
    siteName: z.string().min(1),
    designation: z.string().min(1),
    intro: z
      .object({
        text: z.string(),
        /** True until you supply final copy. Production gate (Phase 2) rejects placeholders. */
        placeholder: z.boolean(),
      })
      .strict(),
    availabilityText: z.string().min(1),
    publicEmail: z.email(),
    resume: z
      .object({
        path: z.string().regex(/^\/[^\s]+\.pdf$/i, "Must be a site-root path to a .pdf file"),
        downloadName: z.string().regex(/\.pdf$/i),
        label: z.string().min(1),
      })
      .strict(),
    avatar: z
      .object({
        /** Path under /public. Omit while the avatar does not exist: a placeholder renders. */
        src: z.string().startsWith("/").optional(),
        alt: z.string().optional(),
        decorative: z.boolean(),
      })
      .strict(),
  })
  .strict();
export type SiteConfig = z.infer<typeof siteConfigSchema>;

/* ---------------------------------------------------------------- Social links */

export const socialIds = ["github", "linkedin", "email", "instagram", "x", "other"] as const;
export const socialPlacements = ["header", "footer", "contact", "home"] as const;

export const socialLinkSchema = z
  .object({
    id: z.enum(socialIds),
    /** Accessible name, e.g. "GitHub profile". */
    label: z.string().min(1),
    /** Rendered ONLY when present (no empty icons, no dead links). */
    url: z.string().optional(),
    placements: z.array(z.enum(socialPlacements)).min(1),
  })
  .strict()
  .superRefine((link, ctx) => {
    if (!link.url) return;
    if (link.id === "email") {
      if (!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(link.url)) {
        ctx.addIssue({ code: "custom", path: ["url"], message: "Email links must be mailto:" });
      }
      return;
    }
    if (!link.url.startsWith("https://") || !z.url().safeParse(link.url).success) {
      ctx.addIssue({ code: "custom", path: ["url"], message: "Must be an https:// URL" });
    }
  });
export type SocialLink = z.infer<typeof socialLinkSchema>;

/* ---------------------------------------------------------------- Projects */

export const projectStatuses = ["completed", "in-progress", "prototype"] as const;
export const projectContexts = ["personal", "academic", "open-source"] as const;
export const projectCategories = [
  "backend",
  "full-stack",
  "ml",
  "security",
  "devops",
  "other",
] as const;

const screenshotSchema = z
  .object({
    src: z.string().startsWith("/"),
    alt: z.string().min(1),
    caption: z.string().optional(),
  })
  .strict();

export const projectSchema = z
  .object({
    slug,
    title: z.string().min(1),
    summary: z.string().min(1).max(160),
    status: z.enum(projectStatuses),
    context: z.enum(projectContexts),
    category: z.enum(projectCategories),
    tags: z.array(z.string().min(1)).min(1),
    year: z.number().int().min(2000).max(2100),
    featured: z.boolean(),
    order: z.number().int(),
    problem: z.string().min(1),
    solution: z.string().min(1),
    contributions: z.array(z.string().min(1)),
    challenges: z.array(z.string().min(1)).optional(),
    lessons: z.array(z.string().min(1)).optional(),
    links: z.object({ github: httpsUrl.optional(), live: httpsUrl.optional() }).strict(),
    media: z
      .object({
        cover: screenshotSchema.optional(),
        screenshots: z.array(screenshotSchema).optional(),
        diagram: screenshotSchema.optional(),
      })
      .strict()
      .optional(),
    published: z.boolean(),
    /** Placeholder entries exist for development only and never reach production. */
    placeholder: z.boolean(),
    /** You confirm the Appendix B readiness checklist before setting this to true. */
    readinessConfirmed: z.boolean(),
  })
  .strict()
  .superRefine((project, ctx) => {
    if (!project.published || project.placeholder) return;
    if (!project.links.github) {
      ctx.addIssue({
        code: "custom",
        path: ["links", "github"],
        message: "A published project needs a public GitHub repository link",
      });
    }
    if (project.contributions.length < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["contributions"],
        message: "A published project needs at least one real technical contribution",
      });
    }
    if (!project.readinessConfirmed) {
      ctx.addIssue({
        code: "custom",
        path: ["readinessConfirmed"],
        message: "Confirm the project readiness checklist (docs/project-readiness-checklist.md)",
      });
    }
  });
export type Project = z.infer<typeof projectSchema>;

/* ---------------------------------------------------------------- Experience case study */

/**
 * Deliberately has NO fields for repository links, screenshots, live demos or diagrams, and is
 * strict, so confidential material cannot be attached by accident (decision 18, CR-03).
 */
export const experienceSchema = z
  .object({
    slug,
    organization: z.string().min(1),
    /** Required before launch; pending from the owner. */
    roleTitle: z.string().min(1).optional(),
    type: z.literal("internship"),
    startDate: yearMonth,
    endDate: yearMonth,
    status: z.literal("completed"),
    overview: z.string().min(1),
    /** Category-level technologies only. */
    technologies: z.array(z.string().min(1)).min(1),
    responsibilities: z.array(z.string().min(1)).default([]),
    contributions: z.array(z.string().min(1)).default([]),
    challenges: z.array(z.string().min(1)).default([]),
    learnings: z.array(z.string().min(1)).default([]),
    /** Optional public company or project page. Never a private repository. */
    publicLink: httpsUrl.optional(),
    notice: z
      .object({ message: z.string().min(1) })
      .strict()
      .optional(),
    /** Placeholder entries render in development only and are excluded in production. */
    placeholder: z.boolean().default(false),
  })
  .strict()
  .refine((entry) => entry.startDate <= entry.endDate, {
    path: ["endDate"],
    message: "endDate must not be before startDate",
  });
export type Experience = z.infer<typeof experienceSchema>;

/* ---------------------------------------------------------------- Research */

export const researchSchema = z
  .object({
    /** Copy exactly from IEEE Xplore. Never reconstruct from memory (CR-09). */
    title: z.string().min(1),
    conference: z.string().min(1),
    status: z.literal("published-ieee-xplore"),
    xploreUrl: httpsUrl.refine((value) => new URL(value).hostname === "ieeexplore.ieee.org", {
      message: "Must be the official IEEE Xplore page (ieeexplore.ieee.org)",
    }),
    doi: z
      .string()
      .regex(/^10\.\d{4,9}\/\S+$/, "DOI looks like 10.1109/XXXXX")
      .optional(),
    summary: z.string().min(1).optional(),
    authorshipNote: z.string().min(1).optional(),
    keywords: z.array(z.string().min(1)).optional(),
    researchArea: z.string().min(1).optional(),
  })
  .strict();
export type Research = z.infer<typeof researchSchema>;

/* ---------------------------------------------------------------- Skills */

/** Strict on purpose: there is no proficiency, rating or percentage field (CR-08). */
export const skillGroupSchema = z
  .object({
    name: z.string().min(1),
    items: z.array(z.object({ label: z.string().min(1) }).strict()),
  })
  .strict();
export const skillsSchema = z.array(skillGroupSchema);
export type SkillGroup = z.infer<typeof skillGroupSchema>;

/* ---------------------------------------------------------------- About */

export const timelineKinds = ["education", "internship", "publication", "milestone"] as const;

export const timelineEntrySchema = z
  .object({
    id: slug,
    period: z.string().min(1),
    title: z.string().min(1),
    context: z.string().min(1),
    description: z.string().min(1),
    kind: z.enum(timelineKinds),
    href: z.string().startsWith("/").optional(),
    placeholder: z.boolean().default(false),
  })
  .strict();
export type TimelineEntry = z.infer<typeof timelineEntrySchema>;

export const certificationSchema = z
  .object({
    title: z.string().min(1),
    issuer: z.string().min(1),
    date: z.string().min(1).optional(),
    credentialUrl: httpsUrl.optional(),
    placeholder: z.boolean().default(false),
  })
  .strict();
export type Certification = z.infer<typeof certificationSchema>;

export const achievementSchema = z
  .object({
    title: z.string().min(1),
    context: z.string().min(1).optional(),
    date: z.string().min(1).optional(),
    placeholder: z.boolean().default(false),
  })
  .strict();
export type Achievement = z.infer<typeof achievementSchema>;

export const aboutSchema = z
  .object({
    summary: z.string().min(1),
    summaryPlaceholder: z.boolean().default(true),
    interests: z.array(z.string().min(1)).min(1),
    timeline: z.array(timelineEntrySchema),
    certifications: z.array(certificationSchema).default([]),
    achievements: z.array(achievementSchema).default([]),
  })
  .strict();
export type AboutContent = z.infer<typeof aboutSchema>;
