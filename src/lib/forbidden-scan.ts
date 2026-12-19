import fs from "node:fs";
import path from "node:path";

const SCAN_EXTENSIONS = new Set([".ts", ".tsx", ".mdx", ".md", ".json", ".txt", ".html", ".xml"]);
const IGNORED_DIRS = new Set(["node_modules", ".next", ".git", "coverage"]);

export type ForbiddenFinding = {
  file: string;
  termIndex: number;
};

export function parseForbiddenTerms(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[,\r\n]+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 0);
}

/**
 * Scans text for confidential / EX-1 terms case-insensitively without echoing secret values.
 */
export function scanTextForForbiddenTerms(text: string, terms: readonly string[]): number[] {
  if (terms.length === 0) return [];
  const lower = text.toLowerCase();
  const matchedIndices: number[] = [];
  terms.forEach((term, index) => {
    if (lower.includes(term.toLowerCase())) {
      matchedIndices.push(index);
    }
  });
  return matchedIndices;
}

function collectFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, acc);
    } else if (SCAN_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      acc.push(full);
    }
  }
  return acc;
}

export function scanPathsForForbiddenTerms(
  rootDir: string,
  relativeDirs: readonly string[],
  terms: readonly string[],
): ForbiddenFinding[] {
  if (terms.length === 0) return [];
  const findings: ForbiddenFinding[] = [];

  for (const relDir of relativeDirs) {
    const targetDir = path.join(rootDir, relDir);
    for (const file of collectFiles(targetDir)) {
      const content = fs.readFileSync(file, "utf8");
      const matches = scanTextForForbiddenTerms(content, terms);
      for (const termIndex of matches) {
        findings.push({ file: path.relative(rootDir, file), termIndex });
      }
    }
  }

  return findings;
}
