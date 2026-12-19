import fs from "node:fs";
import path from "node:path";
import { githubSnapshotSchema, type GithubSnapshot } from "./schema";

export const DEFAULT_SNAPSHOT_PATH = path.join(
  /* turbopackIgnore: true */ process.cwd(),
  "src",
  "data",
  "generated",
  "github.snapshot.json",
);

/**
 * Loads the committed GitHub snapshot at build time (spec 13, FR-11, NFR-06).
 * Missing, unreadable or schema-invalid snapshots return `null` so the UI hides cleanly.
 */
export function loadGithubSnapshot(
  snapshotPath: string = DEFAULT_SNAPSHOT_PATH,
): GithubSnapshot | null {
  let raw: string;
  try {
    raw = fs.readFileSync(/* turbopackIgnore: true */ snapshotPath, "utf8");
  } catch {
    return null;
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    return null;
  }

  const result = githubSnapshotSchema.safeParse(parsedJson);
  return result.success ? result.data : null;
}
