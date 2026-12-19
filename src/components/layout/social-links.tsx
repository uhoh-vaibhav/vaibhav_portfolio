import type { ComponentType, SVGProps } from "react";
import { ExternalLink } from "@/components/ui/external-link";
import {
  GitHubIcon,
  GlobeIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
  XIcon,
} from "@/components/ui/icons";
import type { SocialLink } from "@/content/schemas";
import { cn } from "@/lib/utils";

const icons: Record<SocialLink["id"], ComponentType<SVGProps<SVGSVGElement>>> = {
  github: GitHubIcon,
  linkedin: LinkedInIcon,
  email: MailIcon,
  instagram: InstagramIcon,
  x: XIcon,
  other: GlobeIcon,
};

export type ConfiguredSocial = Pick<SocialLink, "id" | "label"> & { url: string };

const iconButton =
  "inline-flex size-11 items-center justify-center rounded-md text-text-secondary " +
  "transition-colors duration-150 ease-soft hover:bg-surface-2 hover:text-accent-hover";

/**
 * Icon links for profiles that HAVE a configured URL (callers pass only those, via
 * `getSocialLinks`). External profiles use <ExternalLink> (secure attributes + new-tab notice);
 * `mailto:` links open the mail client directly.
 */
export function SocialLinks({
  links,
  className,
  "aria-label": ariaLabel = "Social links",
}: {
  links: ConfiguredSocial[];
  className?: string;
  "aria-label"?: string;
}) {
  if (links.length === 0) return null;
  return (
    <ul aria-label={ariaLabel} className={cn("flex items-center gap-1", className)}>
      {links.map((link) => {
        const Icon = icons[link.id];
        return (
          <li key={link.id}>
            {link.url.startsWith("mailto:") ? (
              <a href={link.url} aria-label={link.label} className={iconButton}>
                <Icon className="size-5" />
              </a>
            ) : (
              <ExternalLink href={link.url} label={link.label} className={iconButton}>
                <Icon className="size-5" />
              </ExternalLink>
            )}
          </li>
        );
      })}
    </ul>
  );
}
