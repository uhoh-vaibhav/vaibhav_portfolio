export type NavItem = { label: string; href: string };

export type NavModel = {
  /** Primary links shown inline on desktop and in the mobile menu. */
  links: NavItem[];
  /** Emphasised call to action (outlined emerald button). */
  contact: NavItem;
};

/**
 * Header navigation (spec 8.3). Research appears only when real publication data exists.
 * There is intentionally no standalone "Experience" item: it is reached through Home, About
 * and the footer.
 */
export function buildNav({ researchAvailable }: { researchAvailable: boolean }): NavModel {
  const links: NavItem[] = [
    { label: "Projects", href: "/projects" },
    { label: "About", href: "/about" },
  ];
  if (researchAvailable) links.push({ label: "Research", href: "/research" });
  return { links, contact: { label: "Contact", href: "/contact" } };
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
