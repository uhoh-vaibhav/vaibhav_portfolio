import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { refreshGithubSnapshot } from "@/lib/github/fetch";
import { loadGithubSnapshot } from "@/lib/github/loader";
import { githubSnapshotSchema, type GithubSnapshot } from "@/lib/github/schema";

const validSnapshot: GithubSnapshot = {
  schemaVersion: 1,
  generatedAt: "2026-12-17T00:00:00.000Z",
  profile: {
    login: "uhoh-vaibhav",
    name: "Vaibhav Sahu",
    bio: "Backend-focused full-stack developer",
    publicRepos: 8,
    url: "https://github.com/uhoh-vaibhav",
  },
  pinned: [
    {
      name: "api-service",
      description: "Typed Node.js API.",
      url: "https://github.com/uhoh-vaibhav/api-service",
      homepageUrl: "https://example.com",
      stars: 4,
      forks: 1,
      primaryLanguage: { name: "TypeScript" },
      topics: ["nodejs", "api"],
    },
  ],
  languages: [
    { name: "TypeScript", bytes: 8000, percentage: 80 },
    { name: "Python", bytes: 2000, percentage: 20 },
  ],
};

function makeGraphqlFetch({
  profileUser = {
    login: "uhoh-vaibhav",
    name: "Vaibhav Sahu",
    bio: "Backend engineer",
    url: "https://github.com/uhoh-vaibhav",
    repositories: { totalCount: 8 },
    pinnedItems: {
      nodes: [
        {
          name: "api-service",
          description: "Typed Node.js API.",
          url: "https://github.com/uhoh-vaibhav/api-service",
          homepageUrl: "javascript:alert(1)",
          stargazerCount: 4,
          forkCount: 1,
          primaryLanguage: { name: "TypeScript" },
          repositoryTopics: { nodes: [{ topic: { name: "nodejs" } }] },
        },
      ],
    },
  } as Record<string, unknown> | null,
  langUser = {
    repositories: {
      nodes: [
        {
          languages: {
            edges: [
              { size: 800, node: { name: "TypeScript" } },
              { size: 200, node: { name: "Python" } },
            ],
          },
        },
      ],
    },
  } as Record<string, unknown> | null,
  status = 200,
} = {}) {
  return vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
    if (status !== 200) return new Response("error", { status });
    const body = JSON.parse(String(init?.body)) as { query: string };
    if (body.query.includes("PortfolioGithubProfile")) {
      return Response.json({ data: { user: profileUser } });
    }
    return Response.json({ data: { user: langUser } });
  }) as unknown as typeof fetch;
}

describe("GitHub snapshot schema and loader", () => {
  it("rejects reserved contributions field, negative counts and non-github URLs", () => {
    expect(githubSnapshotSchema.safeParse({ ...validSnapshot, contributions: [] }).success).toBe(
      false,
    );
    expect(
      githubSnapshotSchema.safeParse({
        ...validSnapshot,
        profile: { ...validSnapshot.profile, publicRepos: -1 },
      }).success,
    ).toBe(false);
    expect(
      githubSnapshotSchema.safeParse({
        ...validSnapshot,
        profile: { ...validSnapshot.profile, url: "https://gitlab.com/user" },
      }).success,
    ).toBe(false);
  });

  it("returns null when the snapshot file is missing or malformed", () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "gh-loader-"));
    try {
      expect(loadGithubSnapshot(path.join(tempDir, "missing.json"))).toBeNull();
      const broken = path.join(tempDir, "broken.json");
      fs.writeFileSync(broken, "{not valid json", "utf8");
      expect(loadGithubSnapshot(broken)).toBeNull();
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});

describe("refreshGithubSnapshot failure modes and success (spec 22)", () => {
  const dirs: string[] = [];

  afterEach(() => {
    for (const dir of dirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  function setupSnapshotFile(): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gh-refresh-"));
    dirs.push(dir);
    const filePath = path.join(dir, "github.snapshot.json");
    fs.writeFileSync(filePath, JSON.stringify(validSnapshot), "utf8");
    return filePath;
  }

  it("leaves the last known good snapshot intact when the API is down", async () => {
    const outputPath = setupSnapshotFile();
    const before = fs.readFileSync(outputPath, "utf8");

    await expect(
      refreshGithubSnapshot({
        username: "uhoh-vaibhav",
        token: "ghp_test",
        outputPath,
        fetchImpl: makeGraphqlFetch({ status: 503 }),
      }),
    ).rejects.toThrow(/503/);

    expect(fs.readFileSync(outputPath, "utf8")).toBe(before);
  });

  it("leaves the last known good snapshot intact on partial or invalid data", async () => {
    const outputPath = setupSnapshotFile();
    const before = fs.readFileSync(outputPath, "utf8");

    await expect(
      refreshGithubSnapshot({
        username: "uhoh-vaibhav",
        token: "ghp_test",
        outputPath,
        fetchImpl: makeGraphqlFetch({ profileUser: null }),
      }),
    ).rejects.toThrow();

    await expect(
      refreshGithubSnapshot({
        username: "uhoh-vaibhav",
        token: "ghp_test",
        outputPath,
        fetchImpl: makeGraphqlFetch({
          profileUser: {
            login: "uhoh-vaibhav",
            name: "Vaibhav",
            bio: null,
            url: "https://not-github.example/user",
            repositories: { totalCount: 1 },
            pinnedItems: { nodes: [] },
          },
        }),
      }),
    ).rejects.toThrow();

    expect(fs.readFileSync(outputPath, "utf8")).toBe(before);
  });

  it("writes and validates a clean snapshot and strips unsafe homepage URLs on success", async () => {
    const outputPath = setupSnapshotFile();
    const snapshot = await refreshGithubSnapshot({
      username: "uhoh-vaibhav",
      token: "ghp_test",
      outputPath,
      fetchImpl: makeGraphqlFetch(),
      now: () => new Date("2026-12-17T01:00:00.000Z"),
    });

    expect(snapshot.pinned[0]?.homepageUrl).toBeNull();
    expect(snapshot.languages).toEqual([
      { name: "TypeScript", bytes: 800, percentage: 80 },
      { name: "Python", bytes: 200, percentage: 20 },
    ]);
    expect(loadGithubSnapshot(outputPath)).toEqual(snapshot);
  });
});
