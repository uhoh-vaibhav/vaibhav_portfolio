import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy, enforced from Phase 4 onward (spec 15, docs/runbook.md).
 * Turnstile's origin is permitted for script, frame and connect sources.
 * `next dev` needs 'unsafe-eval' for React refresh, so it is allowed in development only.
 */
const turnstileOrigin = "https://challenges.cloudflare.com";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${turnstileOrigin}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${turnstileOrigin}${isDev ? " ws: wss:" : ""}`,
  `frame-src 'self' ${turnstileOrigin}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

export const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/**
 * Resume PDF headers (spec 12.3): discouraged from search indexing while remaining downloadable
 * and keeping a moderate cache lifetime so resume replacements reach visitors promptly.
 */
export const resumeHeaders = [
  { key: "X-Robots-Tag", value: "noindex" },
  { key: "Cache-Control", value: "public, max-age=3600, must-revalidate" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  pageExtensions: ["ts", "tsx", "mdx"],
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/resume/:path*", headers: resumeHeaders },
      { source: "/:path(.*\\.pdf)", headers: resumeHeaders },
    ];
  },
  async redirects() {
    return [
      {
        source: "/experience",
        destination: "/about#experience",
        permanent: false,
      },
    ];
  },
};

const withMDX = createMDX();

export default withMDX(nextConfig);
