import { buttonClasses, type ButtonSize } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/external-link";
import { DownloadIcon } from "@/components/ui/icons";
import type { ResumeInfo } from "@/lib/resume";
import { cn } from "@/lib/utils";

type ResumeActionsProps = {
  resume: ResumeInfo | null;
  size?: ButtonSize;
  className?: string;
};

/**
 * View and Download actions sourced from a single replaceable PDF path (FR-09, spec 12.3).
 * Renders nothing while the PDF file is absent ("absent data means absent UI").
 */
export function ResumeActions({ resume, size = "lg", className }: ResumeActionsProps) {
  if (!resume) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <a
        href={resume.href}
        download={resume.downloadName}
        className={buttonClasses({ variant: "primary", size })}
      >
        <DownloadIcon className="size-[1.1em]" />
        {resume.label}
      </a>
      <ExternalLink
        href={resume.href}
        showIcon
        className={buttonClasses({ variant: "secondary", size })}
      >
        View Resume
      </ExternalLink>
    </div>
  );
}
