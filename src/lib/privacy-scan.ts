import fs from "node:fs";
import path from "node:path";

const TEXT_EXTENSIONS = new Set([".html", ".rsc", ".meta", ".xml", ".txt", ".json", ".js"]);

const GENERIC_PHONE_PATTERNS: RegExp[] = [
  /\btel:[+\d][\d-]{5,}/i,
  /(?:^|[^\w/.-])\+\d{1,3}(?:[\s.-]\(?\d{2,5}\)?[\s.-]\d{3,5}(?:[\s.-]\d{3,5})?|\d{7,12})\b/,
];

export type PrivacyFinding = {
  file: string;
  reason: string;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildPhoneRegexes(knownPhone?: string | null): RegExp[] {
  if (!knownPhone) return [];
  const trimmed = knownPhone.trim();
  if (!trimmed) return [];

  const patterns: RegExp[] = [new RegExp(escapeRegExp(trimmed), "i")];
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length >= 7) {
    // Matches full digit sequence and national 10-digit tail across spaces, dashes or parens.
    patterns.push(new RegExp(digits.split("").join("[\\s().-]*")));
    if (digits.length > 10) {
      const localDigits = digits.slice(-10);
      patterns.push(new RegExp(localDigits.split("").join("[\\s().-]*")));
    }
  }
  return patterns;
}

/**
 * Scans rendered HTML, RSC payloads, metadata, sitemap and structured data text for leaked
 * phone numbers (spec 8.6, 16, 22, NFR-05).
 */
export function scanTextForPhoneLeaks(text: string, knownPhone?: string | null): string[] {
  const hits: string[] = [];

  for (const pattern of GENERIC_PHONE_PATTERNS) {
    if (pattern.test(text)) {
      hits.push("generic phone or tel: pattern");
    }
  }

  for (const pattern of buildPhoneRegexes(knownPhone)) {
    if (pattern.test(text)) {
      hits.push("configured phone digits");
      break;
    }
  }

  return hits;
}

function walkFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      acc.push(full);
    }
  }
  return acc;
}

export function scanBuildOutputForPrivacy(
  nextDir: string,
  knownPhone?: string | null,
): PrivacyFinding[] {
  const findings: PrivacyFinding[] = [];
  const serverAppDir = path.join(nextDir, "server", "app");
  const staticChunksDir = path.join(nextDir, "static");

  for (const file of walkFiles(serverAppDir)) {
    const content = fs.readFileSync(file, "utf8");
    const reasons = scanTextForPhoneLeaks(content, knownPhone);
    for (const reason of reasons) {
      findings.push({ file: path.relative(nextDir, file), reason });
    }
  }

  // Only scan client JS chunks for literal decoded phone digits when a phone number is configured.
  if (knownPhone) {
    for (const file of walkFiles(staticChunksDir)) {
      const content = fs.readFileSync(file, "utf8");
      for (const pattern of buildPhoneRegexes(knownPhone)) {
        if (pattern.test(content)) {
          findings.push({
            file: path.relative(nextDir, file),
            reason: "literal phone digits in client chunk",
          });
          break;
        }
      }
    }
  }

  return findings;
}
