import { refreshGithubSnapshot } from "../src/lib/github/fetch";

const username = process.env.GITHUB_USERNAME?.trim() || "uhoh-vaibhav";
const token = process.env.GH_STATS_TOKEN?.trim() || "";

if (!token) {
  console.error("FAIL: GH_STATS_TOKEN environment variable is required.");
  process.exit(1);
}

async function main() {
  const snapshot = await refreshGithubSnapshot({ username, token });
  console.log(
    `Updated GitHub snapshot for ${snapshot.profile.login}: ${snapshot.profile.publicRepos} public repos, ${snapshot.pinned.length} pinned, ${snapshot.languages.length} languages.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown error";
  console.error(`FAIL: Could not refresh GitHub snapshot: ${message}`);
  process.exit(1);
});
