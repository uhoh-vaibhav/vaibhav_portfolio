import { z } from "zod";

const httpsUrl = z
  .url()
  .refine((value) => value.startsWith("https://"), { message: "Must be an https:// URL" });

const githubUrl = httpsUrl.refine((value) => new URL(value).hostname === "github.com", {
  message: "Must be a github.com URL",
});

/**
 * Schema for the committed GitHub snapshot JSON (spec 11.8).
 * `contributions` is intentionally reserved for Phase 2 and rejected in the MVP.
 */
export const githubSnapshotSchema = z
  .object({
    schemaVersion: z.literal(1),
    generatedAt: z.iso.datetime(),
    profile: z
      .object({
        login: z.string().min(1),
        name: z.string().min(1).nullable(),
        bio: z.string().nullable(),
        publicRepos: z.number().int().nonnegative(),
        url: githubUrl,
      })
      .strict(),
    pinned: z
      .array(
        z
          .object({
            name: z.string().min(1),
            description: z.string().nullable(),
            url: githubUrl,
            homepageUrl: httpsUrl.nullable(),
            stars: z.number().int().nonnegative(),
            forks: z.number().int().nonnegative(),
            primaryLanguage: z
              .object({
                name: z.string().min(1),
                color: z
                  .string()
                  .regex(/^#[0-9a-fA-F]{3,8}$/)
                  .optional(),
              })
              .strict()
              .nullable(),
            topics: z.array(z.string().min(1)),
          })
          .strict(),
      )
      .max(6),
    languages: z.array(
      z
        .object({
          name: z.string().min(1),
          bytes: z.number().int().nonnegative(),
          percentage: z.number().min(0).max(100),
        })
        .strict(),
    ),
  })
  .strict();

export type GithubSnapshot = z.infer<typeof githubSnapshotSchema>;

const FIVE_MINUTES_MS = 5 * 60 * 1000;

export function isSnapshotTimestampCurrent(
  generatedAt: string,
  nowMs: number = Date.now(),
): boolean {
  const parsed = Date.parse(generatedAt);
  if (!Number.isFinite(parsed)) return false;
  return parsed <= nowMs + FIVE_MINUTES_MS;
}
