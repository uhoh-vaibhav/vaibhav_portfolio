import fs from "node:fs";
import path from "node:path";

/**
 * Pure filesystem lookup for assets under `/public`, safe against path traversal.
 * Shared by both server components (`src/lib/resume.ts`) and CLI scripts (`scripts/`).
 */
export function publicFileExists(
  publicPath: string,
  publicDir: string = path.join(/* turbopackIgnore: true */ process.cwd(), "public"),
): boolean {
  const relative = publicPath.replace(/^\/+/, "");
  const resolved = path.resolve(/* turbopackIgnore: true */ publicDir, relative);
  if (!resolved.startsWith(path.resolve(/* turbopackIgnore: true */ publicDir) + path.sep)) {
    return false;
  }
  try {
    return fs.statSync(/* turbopackIgnore: true */ resolved).isFile();
  } catch {
    return false;
  }
}
