import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ArrowUpIcon } from "@/components/ui/icons";
import type { NavItem } from "@/lib/nav";
import { SocialLinks, type ConfiguredSocial } from "./social-links";

type FooterProps = {
  siteName: string;
  designation: string;
  availabilityText: string;
  email: string;
  nav: NavItem[];
  socials: ConfiguredSocial[];
};

/**
 * Footer (spec 8.3): name and positioning, navigation, configured social icons, public email,
 * availability, copyright, back-to-top. Deliberately contains no phone number.
 */
export function Footer({
  siteName,
  designation,
  availabilityText,
  email,
  nav,
  socials,
}: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer-glow mt-auto border-t border-border-subtle">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-h4 font-semibold text-text-primary">{siteName}</p>
            <p className="mt-2 max-w-[40ch] text-small text-text-secondary">{designation}</p>
            <p className="mt-4 text-small text-text-muted">{availabilityText}</p>
          </div>

          <nav aria-label="Footer" className="lg:col-span-3">
            <p className="font-mono text-label uppercase text-text-muted">Navigate</p>
            <ul className="mt-4 space-y-2">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-small text-text-secondary underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <p className="font-mono text-label uppercase text-text-muted">Get in touch</p>
            <p className="mt-4">
              <a
                href={`mailto:${email}`}
                className="text-small text-text-primary underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
              >
                {email}
              </a>
            </p>
            <SocialLinks links={socials} className="-ml-3 mt-3" aria-label="Social links" />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
          <p className="text-small text-text-muted">
            &copy; {year} {siteName}
          </p>
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 rounded-md text-small text-text-secondary transition-colors hover:text-accent-hover"
          >
            Back to top
            <ArrowUpIcon className="size-[1.1em]" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
