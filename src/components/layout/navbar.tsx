"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DownloadIcon, MenuIcon } from "@/components/ui/icons";
import { isActivePath, type NavModel } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { MobileMenu, type ResumeLink } from "./mobile-menu";
import { SocialLinks, type ConfiguredSocial } from "./social-links";

type NavbarProps = {
  siteName: string;
  nav: NavModel;
  socials: ConfiguredSocial[];
  resume: ResumeLink | null;
};

/**
 * Sticky header (spec 8.3): transparent at the top, a blurred surface with a bottom border once
 * the page scrolls. Scroll state comes from an IntersectionObserver on a sentinel at the very
 * top of the page, so there is no scroll listener.
 */
export function Navbar({ siteName, nav, socials, resume }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(entry ? !entry.isIntersecting : false),
      { threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const desktopLink = (active: boolean) =>
    cn(
      "relative px-3 py-2 text-small font-medium transition-colors duration-150 ease-soft",
      "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-accent after:transition-opacity",
      active
        ? "text-text-primary after:opacity-100"
        : "text-text-secondary after:opacity-0 hover:text-text-primary",
    );

  return (
    <>
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-2"
      />
      <header
        data-scrolled={scrolled}
        className={cn(
          "sticky top-0 z-50 border-b border-transparent transition-colors duration-250 ease-soft",
          "data-[scrolled=true]:border-border-subtle data-[scrolled=true]:bg-(--nav-surface)",
          "data-[scrolled=true]:backdrop-blur-md",
        )}
      >
        <Container className="flex h-(--header-height) items-center justify-between gap-6">
          <Link
            href="/"
            className="rounded-md text-h4 font-semibold tracking-tight text-text-primary transition-colors hover:text-accent-hover"
          >
            {siteName}
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.links.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={desktopLink(active)}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <SocialLinks links={socials} aria-label="Social links" />
            {resume ? (
              <a
                href={resume.href}
                download={resume.downloadName}
                className={buttonClasses({ variant: "ghost", size: "sm" })}
              >
                <DownloadIcon className="size-[1.1em]" />
                Resume
              </a>
            ) : null}
            <Link
              href={nav.contact.href}
              aria-current={isActivePath(pathname, nav.contact.href) ? "page" : undefined}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              {nav.contact.label}
            </Link>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            className="inline-flex size-11 items-center justify-center rounded-md text-text-primary hover:bg-surface-2 lg:hidden"
          >
            <MenuIcon className="size-6" />
          </button>
        </Container>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={nav.links}
        contact={nav.contact}
        socials={socials}
        resume={resume}
        pathname={pathname}
        returnFocusTo={menuButtonRef}
      />
    </>
  );
}
