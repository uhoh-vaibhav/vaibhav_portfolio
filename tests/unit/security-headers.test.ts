import { afterEach, describe, expect, it, vi } from "vitest";

async function loadHeaders(nodeEnv: string) {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", nodeEnv);
  const mod = await import("../../next.config");
  const rules = await mod.default.headers!();
  return Object.fromEntries(rules[0]!.headers.map((h) => [h.key, h.value]));
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("security headers (Phase 4 enforced CSP)", () => {
  it("sends the standard hardening headers on every route", async () => {
    const headers = await loadHeaders("production");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["Strict-Transport-Security"]).toContain("max-age=");
    expect(headers["Permissions-Policy"]).toContain("camera=()");
  });

  it("enforces Content-Security-Policy rather than report-only (Phase 4)", async () => {
    const headers = await loadHeaders("production");
    expect(headers["Content-Security-Policy"]).toContain("default-src 'self'");
    expect(headers["Content-Security-Policy-Report-Only"]).toBeUndefined();
  });

  it("allows unsafe-eval only in development", async () => {
    expect((await loadHeaders("production"))["Content-Security-Policy"]).not.toContain(
      "unsafe-eval",
    );
    expect((await loadHeaders("development"))["Content-Security-Policy"]).toContain("unsafe-eval");
  });

  it("forbids framing and plugin content", async () => {
    const csp = (await loadHeaders("production"))["Content-Security-Policy"]!;
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
  });

  it("permits Cloudflare Turnstile in script-src, frame-src and connect-src (Phase 3)", async () => {
    const csp = (await loadHeaders("production"))["Content-Security-Policy"]!;
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com");
    expect(csp).toContain("frame-src 'self' https://challenges.cloudflare.com");
    expect(csp).toContain("connect-src 'self' https://challenges.cloudflare.com");
  });

  it("serves resume PDFs with X-Robots-Tag: noindex and moderate caching", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    const mod = await import("../../next.config");
    const rules = await mod.default.headers!();
    const resumeRule = rules.find((r) => r.source === "/resume/:path*");
    const pdfRule = rules.find((r) => r.source === "/:path(.*\\.pdf)");
    for (const rule of [resumeRule, pdfRule]) {
      expect(rule).toBeDefined();
      const map = Object.fromEntries(rule!.headers.map((h) => [h.key, h.value]));
      expect(map["X-Robots-Tag"]).toBe("noindex");
      expect(map["Cache-Control"]).toContain("max-age=");
    }
  });

  it("redirects /experience to the About experience section", async () => {
    vi.resetModules();
    const mod = await import("../../next.config");
    const redirects = await mod.default.redirects!();
    expect(redirects).toContainEqual(
      expect.objectContaining({
        source: "/experience",
        destination: "/about#experience",
      }),
    );
  });
});
