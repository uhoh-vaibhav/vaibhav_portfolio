import { siteConfigSchema } from "./schemas";

export const site = siteConfigSchema.parse({
  siteName: "Vaibhav Sahu",
  designation: "Backend-focused Full-Stack Developer",
  intro: {
    text: "I design backend services, REST APIs and full-stack web applications using Node.js, TypeScript, Python, PostgreSQL and MongoDB-with a strong focus on schema validation, application security, and applied ML systems.",
    placeholder: false,
  },
  availabilityText: "Open to Full-Time Opportunities and Internships",
  publicEmail: "vaibhavsahu8840@gmail.com",
  resume: {
    // Replace the resume by replacing this one file in /public. No component changes needed.
    path: "/resume/Vaibhav-Sahu-Resume.pdf",
    downloadName: "Vaibhav-Sahu-Resume.pdf",
    label: "Download Resume",
  },
  avatar: {
    src: "/avatar/portrait.webp",
    alt: "Portrait of Vaibhav Sahu",
    decorative: false,
  },
});
