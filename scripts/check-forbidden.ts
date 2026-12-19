import { parseForbiddenTerms, scanPathsForForbiddenTerms } from "../src/lib/forbidden-scan";

const terms = parseForbiddenTerms(process.env.FORBIDDEN_TERMS);
const requireTerms = process.env.REQUIRE_FORBIDDEN_TERMS === "true";

if (terms.length === 0) {
  if (requireTerms) {
    console.error("FAIL: FORBIDDEN_TERMS secret is empty while REQUIRE_FORBIDDEN_TERMS=true.");
    process.exit(1);
  }
  console.log(
    "INFO: FORBIDDEN_TERMS is not set; skipping confidential-term scan (set as a CI secret).",
  );
  process.exit(0);
}

const findings = scanPathsForForbiddenTerms(process.cwd(), ["src", "public", "docs"], terms);

if (findings.length > 0) {
  for (const finding of findings) {
    // Report file and term index only so CI logs never echo confidential term values.
    console.error(`FAIL: Forbidden term #${finding.termIndex + 1} matched in ${finding.file}.`);
  }
  process.exit(1);
}

console.log(`PASS: Forbidden-terms scan checked ${terms.length} term(s) with 0 matches.`);
