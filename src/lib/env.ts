import { z } from "zod";

/**
 * Validated environment. Phase 0 defines the contract; Phase 3 starts requiring the
 * contact-form variables (see `requireContactEnv`). Empty strings count as "not set".
 */

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(emptyToUndefined, schema.optional());

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: optional(z.url()),
  NEXT_PUBLIC_ALLOW_INDEXING: z.preprocess(
    emptyToUndefined,
    z.enum(["true", "false"]).default("false"),
  ),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optional(z.string().min(1)),
});

export const serverEnvSchema = z.object({
  RESEND_API_KEY: optional(z.string().min(1)),
  CONTACT_TO_EMAIL: optional(z.email()),
  CONTACT_FROM_EMAIL: optional(z.string().min(3)),
  TURNSTILE_SECRET_KEY: optional(z.string().min(1)),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

type Source = Record<string, string | undefined>;

function formatIssues(error: z.ZodError): string {
  return error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`).join("\n");
}

export function parsePublicEnv(source: Source = process.env): PublicEnv {
  const result = publicEnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid public environment variables:\n${formatIssues(result.error)}`);
  }
  return result.data;
}

export function parseServerEnv(source: Source = process.env): ServerEnv {
  const result = serverEnvSchema.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid server environment variables:\n${formatIssues(result.error)}`);
  }
  return result.data;
}

export type ContactEnv = {
  RESEND_API_KEY: string;
  CONTACT_TO_EMAIL: string;
  CONTACT_FROM_EMAIL: string;
  TURNSTILE_SECRET_KEY: string;
};

/**
 * Used by the contact endpoint from Phase 3. Fails loudly, listing every missing variable by
 * name (never by value), so a misconfigured deployment is obvious instead of silently broken.
 */
export function requireContactEnv(source: Source = process.env): ContactEnv {
  const env = parseServerEnv(source);
  const missing = (
    ["RESEND_API_KEY", "CONTACT_TO_EMAIL", "CONTACT_FROM_EMAIL", "TURNSTILE_SECRET_KEY"] as const
  ).filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required contact environment variables: ${missing.join(", ")}`);
  }
  return env as ContactEnv;
}

export function isIndexingAllowed(source: Source = process.env): boolean {
  return parsePublicEnv(source).NEXT_PUBLIC_ALLOW_INDEXING === "true";
}
