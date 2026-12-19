import { experienceSchema, type Experience } from "../schemas";
import { z } from "zod";

/**
 * Verified experience case studies live under /experience/[slug] (decision 18).
 * Kept empty for production until Vaibhav confirms the exact role title and approves every
 * sentence below against docs/confidentiality-checklist.md (CR-03, CR-04).
 */
export const experiences: Experience[] = z.array(experienceSchema).parse([]);

/**
 * Development-only Appendix A draft for /experience/jobiffi (spec 9.5, decision 3).
 * Excluded from production builds while `placeholder: true`. Once verified and approved, copy
 * into `experiences` above with `placeholder: false` and set `jobiffi-internship` placeholder
 * to `false` in src/content/about.ts.
 */
export const devPlaceholderExperiences: Experience[] = z.array(experienceSchema).parse([
  {
    slug: "jobiffi",
    organization: "Jobiffi",
    roleTitle: "Backend Developer Intern",
    type: "internship",
    startDate: "2026-05",
    endDate: "2026-07",
    status: "completed",
    overview:
      "Draft preview (dev-only): Contributed to backend services, authentication flows, API security hardening, and frontend/backend integration during a three-month summer internship.",
    technologies: [
      "Node.js",
      "Express",
      "MongoDB Atlas",
      "REST APIs",
      "Authentication and authorization",
      "Google OAuth",
      "LinkedIn OpenID Connect",
      "Backend security improvements",
      "Rate limiting",
      "Error handling",
      "Frontend and backend integration",
    ],
    responsibilities: [
      "Contributed to backend REST API endpoints supporting application workflows alongside the engineering team.",
      "Assisted with authentication and authorization integration, including third-party sign-in providers.",
      "Helped wire frontend views to backend endpoints cleanly with predictable response and error states.",
    ],
    contributions: [
      "Contributed to authentication flows, including Google OAuth and LinkedIn OpenID Connect sign-in.",
      "Worked on backend security hardening including request rate limiting and consistent error-handling middleware.",
      "Supported full-stack API integration and request validation across client and server boundaries.",
    ],
    challenges: [
      "Coordinating external OAuth / OpenID Connect callback states reliably across browser redirects without exposing internal error details.",
      "Balancing rate-limiting protections with clear client feedback for legitimate retries.",
    ],
    learnings: [
      "Designing uniform validation and error contracts early makes frontend integration significantly smoother.",
      "Security defaults such as strict origin/redirect checks and defensive rate limits are far easier to maintain when centralized in middleware.",
    ],
    placeholder: true,
  },
]);
