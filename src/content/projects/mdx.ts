import type { ComponentType } from "react";

const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  careeros: () => import("./careeros.mdx"),
  "talent-risk": () => import("./talent-risk.mdx"),
  "mirage-money": () => import("./mirage-money.mdx"),
};

/** Loads optional MDX narrative for a project when a matching module is registered. */
export async function loadProjectMdx(slug: string): Promise<ComponentType | null> {
  const load = loaders[slug];
  if (!load) return null;
  const mod = await load();
  return mod.default;
}
