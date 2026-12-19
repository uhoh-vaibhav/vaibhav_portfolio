import { aboutSchema, type AboutContent } from "./schemas";

/**
 * About page content (spec 9.2, FR-03).
 * Summary reflects confirmed positioning (spec 2.4), verified public repositories, and the
 * Jobiffi internship dates (decision 3). Timeline entries remain dev-only placeholders until
 * exact degree dates and Appendix A Jobiffi sign-off are confirmed (CR-01, CR-06).
 */
export const about: AboutContent = aboutSchema.parse({
  summary:
    "Backend-focused full-stack developer completing an MCA at CHRIST (Deemed to be University), Delhi NCR. I enjoy designing well-structured REST APIs, microservice boundaries, and data-backed applications across TypeScript, Node.js, Python, PostgreSQL and MongoDB—pairing clear input validation and security defaults with practical engineering workflows.",
  summaryPlaceholder: false,
  interests: [
    "Backend development",
    "Full-stack development",
    "REST APIs",
    "Node.js and Express",
    "React and TypeScript",
    "MongoDB",
    "Python",
    "Machine learning fundamentals",
    "Cloud and DevOps",
    "Application security",
  ],
  timeline: [
    {
      id: "education-placeholder",
      period: "MCA (2026 graduating class — start year pending)",
      title: "Master of Computer Applications (MCA)",
      context: "CHRIST (Deemed to be University), Delhi NCR · Placeholder",
      description:
        "Confirm exact enrollment and completion dates in src/content/about.ts and set `placeholder: false` before launch.",
      kind: "education",
      placeholder: true,
    },
    {
      id: "jobiffi-internship",
      period: "May 2026 – July 2026",
      title: "Internship at Jobiffi",
      context: "Completed",
      description:
        "Contributed to backend REST APIs, authentication flows (Google OAuth and LinkedIn OpenID Connect), security hardening, and frontend/backend integration at a general contribution level.",
      kind: "internship",
      href: "/experience/jobiffi",
      placeholder: true,
    },
  ],
  certifications: [],
  achievements: [],
});
