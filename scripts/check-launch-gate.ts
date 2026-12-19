import { about, experiences, projects, research, site, skillGroups } from "../src/content";
import { evaluateLaunchGate } from "../src/lib/launch-gate";
import { publicFileExists } from "../src/lib/public-files";

const result = evaluateLaunchGate({
  site,
  about,
  projects,
  experiences,
  research,
  skillGroups,
  resumeExists: publicFileExists(site.resume.path),
});

console.log("Launch gate summary:", JSON.stringify(result.summary));

for (const warning of result.warnings) {
  console.warn(`WARN: ${warning}`);
}

if (!result.ok) {
  for (const error of result.errors) {
    console.error(`FAIL: ${error}`);
  }
  process.exit(1);
}

console.log("PASS: Gate 1 launch readiness checks passed.");
