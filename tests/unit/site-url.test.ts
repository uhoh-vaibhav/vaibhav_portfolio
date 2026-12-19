import { describe, expect, it } from "vitest";
import { resolveSiteUrl } from "@/lib/site-url";

describe("resolveSiteUrl", () => {
  it("uses the explicit variable and keeps only the origin", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://example.com/some/path/" }).href).toBe(
      "https://example.com/",
    );
  });

  it("accepts a bare hostname", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "example.com" }).href).toBe(
      "https://example.com/",
    );
  });

  it("falls back to the Vercel production URL, then the deployment URL", () => {
    expect(
      resolveSiteUrl({ VERCEL_ENV: "production", VERCEL_PROJECT_PRODUCTION_URL: "site.vercel.app" })
        .href,
    ).toBe("https://site.vercel.app/");
    expect(
      resolveSiteUrl({ VERCEL_ENV: "preview", VERCEL_URL: "site-git-x.vercel.app" }).href,
    ).toBe("https://site-git-x.vercel.app/");
  });

  it("defaults to localhost outside production", () => {
    expect(resolveSiteUrl({ NODE_ENV: "development" }).href).toBe("http://localhost:3000/");
  });

  it("fails loudly in production when nothing is configured", () => {
    expect(() => resolveSiteUrl({ NODE_ENV: "production" })).toThrow(/NEXT_PUBLIC_SITE_URL/);
  });
});
