"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { buttonClasses } from "@/components/ui/button";
import { CloseIcon, DownloadIcon } from "@/components/ui/icons";
import type { NavItem } from "@/lib/nav";
import { isActivePath } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { SocialLinks, type ConfiguredSocial } from "./social-links";

export type ResumeLink = { href: string; downloadName: string; label: string };

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
  links: NavItem[];
  contact: NavItem;
  socials: ConfiguredSocial[];
  resume: ResumeLink | null;
  pathname: string;
  /** Element that opened the menu; focus returns to it on close. */
  returnFocusTo: React.RefObject<HTMLElement | null>;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full-screen navigation dialog for screens under 1024 px (spec 8.3): traps focus, closes on
 * Escape or when a link is chosen, locks page scroll, and returns focus to the menu button.
 */
export function MobileMenu({
  open,
  onClose,
  links,
  contact,
  socials,
  resume,
  pathname,
  returnFocusTo,
}: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const returnTarget = returnFocusTo.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      returnTarget?.focus();
    };
  }, [open, returnFocusTo]);

  if (!open) return null;

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const linkClass = (active: boolean) =>
    cn(
      "block rounded-md px-3 py-3 text-h3 transition-colors duration-150 ease-soft",
      active ? "text-accent-hover" : "text-text-primary hover:text-accent-hover",
    );

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[60] flex flex-col bg-bg/95 backdrop-blur-xl lg:hidden"
    >
      <div className="flex h-(--header-height) items-center justify-end px-5 sm:px-8">
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex size-11 items-center justify-center rounded-md text-text-primary hover:bg-surface-2"
        >
          <CloseIcon className="size-6" />
        </button>
      </div>

      <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 pb-10 sm:px-8">
        <ul className="-mx-3 space-y-1">
          {links.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={linkClass(active)}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-8 flex flex-col gap-3">
          {resume ? (
            <a
              href={resume.href}
              download={resume.downloadName}
              onClick={onClose}
              className={buttonClasses({ variant: "secondary", size: "lg" })}
            >
              <DownloadIcon className="size-[1.1em]" />
              {resume.label}
            </a>
          ) : null}
          <Link
            href={contact.href}
            onClick={onClose}
            aria-current={isActivePath(pathname, contact.href) ? "page" : undefined}
            className={buttonClasses({ variant: "outline", size: "lg" })}
          >
            {contact.label}
          </Link>
        </div>

        <SocialLinks links={socials} className="-ml-3 mt-8" aria-label="Social links" />
      </nav>
    </div>
  );
}
