import "server-only";
import type { SiteConfig } from "@/content/schemas";
import { publicFileExists } from "./public-files";

export { publicFileExists };

export type ResumeInfo = {
  href: string;
  downloadName: string;
  label: string;
};

/**
 * Returns resume metadata only when the PDF actually exists in `/public` (spec 7.1, FR-09).
 */
export function getResumeInfo(resume: SiteConfig["resume"]): ResumeInfo | null {
  return publicFileExists(resume.path)
    ? { href: resume.path, downloadName: resume.downloadName, label: resume.label }
    : null;
}
