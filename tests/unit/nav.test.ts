import { describe, expect, it } from "vitest";
import { buildNav, isActivePath } from "@/lib/nav";

describe("navigation model", () => {
  it("hides Research until publication data exists", () => {
    expect(buildNav({ researchAvailable: false }).links.map((l) => l.label)).toEqual([
      "Projects",
      "About",
    ]);
    expect(buildNav({ researchAvailable: true }).links.map((l) => l.label)).toEqual([
      "Projects",
      "About",
      "Research",
    ]);
  });

  it("keeps Contact as the separate call to action and has no Experience item", () => {
    const nav = buildNav({ researchAvailable: true });
    expect(nav.contact).toEqual({ label: "Contact", href: "/contact" });
    expect(nav.links.some((l) => l.label === "Experience")).toBe(false);
  });

  it("marks parent routes active for nested paths", () => {
    expect(isActivePath("/projects/sample", "/projects")).toBe(true);
    expect(isActivePath("/projects", "/projects")).toBe(true);
    expect(isActivePath("/about", "/projects")).toBe(false);
    expect(isActivePath("/projectsx", "/projects")).toBe(false);
  });
});
