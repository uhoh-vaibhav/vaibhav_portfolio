import type { Research } from "./schemas";

/**
 * IEEE CI2A 2026 paper (published in IEEE Xplore).
 * Keep `null` until you have the exact details. While null, the Research route, navigation
 * item, Home card and structured data are all omitted (spec 11.4). Never guess these values.
 *
 * Example shape once known (validated by `researchSchema`):
 *   { title, conference: "IEEE CI2A 2026", status: "published-ieee-xplore", xploreUrl, doi?, ... }
 */
export const research: Research | null = null;
