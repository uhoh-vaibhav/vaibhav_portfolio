import type { ComponentType } from "react";

const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  jobiffi: () => import("./jobiffi.mdx"),
};

/** Loads optional MDX narrative for an experience entry when a matching module is registered. */
export async function loadExperienceMdx(slug: string): Promise<ComponentType | null> {
  const load = loaders[slug];
  if (!load) return null;
  const mod = await load();
  return mod.default;
}
