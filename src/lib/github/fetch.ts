import fs from "node:fs";
import path from "node:path";
import { DEFAULT_SNAPSHOT_PATH } from "./loader";
import { githubSnapshotSchema, isSnapshotTimestampCurrent, type GithubSnapshot } from "./schema";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

const PROFILE_AND_PINNED_QUERY = `
  query PortfolioGithubProfile($login: String!) {
    user(login: $login) {
      login
      name
      bio
      url
      repositories(privacy: PUBLIC) {
        totalCount
      }
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            description
            url
            homepageUrl
            stargazerCount
            forkCount
            primaryLanguage {
              name
              color
            }
            repositoryTopics(first: 6) {
              nodes {
                topic {
                  name
                }
              }
            }
          }
        }
      }
    }
  }
`;

const LANGUAGES_QUERY = `
  query PortfolioGithubLanguages($login: String!) {
    user(login: $login) {
      repositories(
        first: 100
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
              }
            }
          }
        }
      }
    }
  }
`;

type GraphqlResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

type ProfileQueryData = {
  user: {
    login: string;
    name: string | null;
    bio: string | null;
    url: string;
    repositories?: { totalCount: number };
    pinnedItems?: {
      nodes?: ({
        name?: string;
        description?: string | null;
        url?: string;
        homepageUrl?: string | null;
        stargazerCount?: number;
        forkCount?: number;
        primaryLanguage?: { name: string; color?: string } | null;
        repositoryTopics?: { nodes?: ({ topic?: { name?: string } } | null)[] };
      } | null)[];
    };
  } | null;
};

type LanguagesQueryData = {
  user: {
    repositories?: {
      nodes?: ({
        languages?: {
          edges?: ({ size?: number; node?: { name?: string } } | null)[];
        };
      } | null)[];
    };
  } | null;
};

function sanitizeHomepageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("https://")) return null;
  try {
    return new URL(trimmed).toString();
  } catch {
    return null;
  }
}

async function queryGraphql<T>(
  query: string,
  variables: Record<string, string>,
  token: string,
  fetchImpl: typeof fetch,
): Promise<T> {
  const response = await fetchImpl(GITHUB_GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "vaibhav-sahu-portfolio-snapshot",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP error: ${response.status}`);
  }

  const payload = (await response.json()) as GraphqlResponse<T>;
  if (payload.errors && payload.errors.length > 0) {
    throw new Error(`GitHub GraphQL error: ${payload.errors.map((e) => e.message).join("; ")}`);
  }
  if (!payload.data) {
    throw new Error("GitHub GraphQL response missing data.");
  }
  return payload.data;
}

export type FetchGithubSnapshotOptions = {
  username: string;
  token: string;
  fetchImpl?: typeof fetch;
  now?: () => Date;
};

/**
 * Fetches GitHub profile, up to 6 pinned repositories and aggregate language usage across owned
 * public non-fork repositories, split into two queries to respect GraphQL resource limits (spec 13).
 */
export async function fetchGithubSnapshot({
  username,
  token,
  fetchImpl = fetch,
  now = () => new Date(),
}: FetchGithubSnapshotOptions): Promise<GithubSnapshot> {
  if (!username.trim()) throw new Error("GITHUB_USERNAME is required.");
  if (!token.trim()) throw new Error("GH_STATS_TOKEN is required.");

  const [profileData, languagesData] = await Promise.all([
    queryGraphql<ProfileQueryData>(PROFILE_AND_PINNED_QUERY, { login: username }, token, fetchImpl),
    queryGraphql<LanguagesQueryData>(LANGUAGES_QUERY, { login: username }, token, fetchImpl),
  ]);

  const user = profileData.user;
  if (!user || !user.repositories || !user.pinnedItems?.nodes) {
    throw new Error("GitHub profile or pinned items missing in GraphQL response.");
  }

  const langUser = languagesData.user;
  if (!langUser || !langUser.repositories?.nodes) {
    throw new Error("GitHub repository languages missing in GraphQL response.");
  }

  const byteTotals = new Map<string, number>();
  for (const repo of langUser.repositories.nodes) {
    const edges = repo?.languages?.edges ?? [];
    for (const edge of edges) {
      const name = edge?.node?.name;
      const size = edge?.size;
      if (name && typeof size === "number" && Number.isInteger(size) && size > 0) {
        byteTotals.set(name, (byteTotals.get(name) ?? 0) + size);
      }
    }
  }

  const grandTotalBytes = Array.from(byteTotals.values()).reduce((sum, n) => sum + n, 0);
  const languages = Array.from(byteTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: grandTotalBytes > 0 ? Math.round((bytes / grandTotalBytes) * 1000) / 10 : 0,
    }));

  const pinned = user.pinnedItems.nodes
    .filter((node): node is NonNullable<typeof node> => Boolean(node && node.name && node.url))
    .slice(0, 6)
    .map((repo) => ({
      name: repo.name!,
      description: repo.description?.trim() || null,
      url: repo.url!,
      homepageUrl: sanitizeHomepageUrl(repo.homepageUrl),
      stars: repo.stargazerCount ?? 0,
      forks: repo.forkCount ?? 0,
      primaryLanguage: repo.primaryLanguage
        ? {
            name: repo.primaryLanguage.name,
            ...(repo.primaryLanguage.color ? { color: repo.primaryLanguage.color } : {}),
          }
        : null,
      topics: (repo.repositoryTopics?.nodes ?? [])
        .map((n) => n?.topic?.name)
        .filter((topic): topic is string => Boolean(topic)),
    }));

  const generatedAtDate = now();
  const generatedAt = generatedAtDate.toISOString();
  if (!isSnapshotTimestampCurrent(generatedAt, generatedAtDate.getTime())) {
    throw new Error("Generated timestamp is invalid.");
  }

  const candidate: GithubSnapshot = {
    schemaVersion: 1,
    generatedAt,
    profile: {
      login: user.login,
      name: user.name?.trim() || null,
      bio: user.bio?.trim() || null,
      publicRepos: user.repositories.totalCount,
      url: user.url,
    },
    pinned,
    languages,
  };

  return githubSnapshotSchema.parse(candidate);
}

/**
 * Refreshes the snapshot file on disk ONLY when fetch + validation succeed. Any failure leaves
 * the previous snapshot completely intact (spec 13, 22).
 */
export async function refreshGithubSnapshot(
  options: FetchGithubSnapshotOptions & { outputPath?: string },
): Promise<GithubSnapshot> {
  const outputPath = options.outputPath ?? DEFAULT_SNAPSHOT_PATH;
  const snapshot = await fetchGithubSnapshot(options);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  return snapshot;
}
