import { describe, expect, it } from "vitest";
import { isIndexingAllowed, parsePublicEnv, parseServerEnv, requireContactEnv } from "@/lib/env";

describe("environment validation", () => {
  it("defaults indexing to off and treats empty strings as unset", () => {
    const env = parsePublicEnv({ NEXT_PUBLIC_SITE_URL: "", NEXT_PUBLIC_ALLOW_INDEXING: "" });
    expect(env.NEXT_PUBLIC_SITE_URL).toBeUndefined();
    expect(env.NEXT_PUBLIC_ALLOW_INDEXING).toBe("false");
  });

  it("rejects an invalid site URL with a readable message", () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SITE_URL: "not a url" })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    );
  });

  it("only allows indexing when explicitly enabled", () => {
    expect(isIndexingAllowed({})).toBe(false);
    expect(isIndexingAllowed({ NEXT_PUBLIC_ALLOW_INDEXING: "true" })).toBe(true);
    expect(() => isIndexingAllowed({ NEXT_PUBLIC_ALLOW_INDEXING: "yes" })).toThrow();
  });

  it("validates the recipient address format", () => {
    expect(() => parseServerEnv({ CONTACT_TO_EMAIL: "nope" })).toThrow(/CONTACT_TO_EMAIL/);
  });

  it("lists missing contact variables by name only, never by value", () => {
    const secret = "re_super_secret_value";
    try {
      requireContactEnv({ RESEND_API_KEY: secret });
      throw new Error("should have thrown");
    } catch (error) {
      const message = (error as Error).message;
      expect(message).toContain("CONTACT_TO_EMAIL");
      expect(message).toContain("CONTACT_FROM_EMAIL");
      expect(message).toContain("TURNSTILE_SECRET_KEY");
      expect(message).not.toContain("RESEND_API_KEY");
      expect(message).not.toContain(secret);
    }
  });

  it("returns the full contact configuration when everything is set", () => {
    const env = requireContactEnv({
      RESEND_API_KEY: "key",
      CONTACT_TO_EMAIL: "me@example.com",
      CONTACT_FROM_EMAIL: "Portfolio <onboarding@resend.dev>",
      TURNSTILE_SECRET_KEY: "secret",
    });
    expect(env.CONTACT_TO_EMAIL).toBe("me@example.com");
  });
});
