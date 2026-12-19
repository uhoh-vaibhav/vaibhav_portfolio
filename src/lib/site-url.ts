/**
 * Single source of truth for the site's absolute URL (spec NFR-08).
 * Every canonical URL, sitemap entry, share tag and structured-data URL derives from this.
 */

type Env = Record<string, string | undefined>;

function normalize(raw: string): URL {
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return new URL(new URL(withProtocol).origin);
}

export function resolveSiteUrl(env: Env = process.env): URL {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return normalize(explicit);

  // Convenience fallbacks for the free Vercel subdomain, before a custom domain exists.
  if (env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL) {
    return normalize(env.VERCEL_PROJECT_PRODUCTION_URL);
  }
  if (env.VERCEL_URL) return normalize(env.VERCEL_URL);

  if (env.NODE_ENV !== "production") return new URL("http://localhost:3000");

  throw new Error(
    "NEXT_PUBLIC_SITE_URL is required for production builds. Set it in your hosting " +
      "environment (see .env.example and docs/runbook.md).",
  );
}
