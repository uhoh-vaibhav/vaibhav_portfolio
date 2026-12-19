import { about, experiences, projects, research, site, socialLinks } from "../src/content";
import { validatePortfolioLinks } from "../src/lib/link-check";

const errors = validatePortfolioLinks({
  site,
  about,
  projects,
  experiences,
  research,
  socials: socialLinks,
});

if (errors.length > 0) {
  for (const err of errors) {
    console.error(`FAIL: ${err}`);
  }
  process.exit(1);
}

console.log(
  "PASS: Portfolio internal routes, external URL formats and media asset paths are valid.",
);
