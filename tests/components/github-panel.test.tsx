import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GithubPanel } from "@/components/sections/github-panel";
import type { GithubSnapshot } from "@/lib/github/schema";

const sampleSnapshot: GithubSnapshot = {
  schemaVersion: 1,
  generatedAt: "2026-12-17T00:00:00.000Z",
  profile: {
    login: "uhoh-vaibhav",
    name: "Vaibhav Sahu",
    bio: "Developer",
    publicRepos: 8,
    url: "https://github.com/uhoh-vaibhav",
  },
  pinned: [
    {
      name: "api-service",
      description: "Typed Node.js API.",
      url: "https://github.com/uhoh-vaibhav/api-service",
      homepageUrl: "https://api.example.com",
      stars: 12,
      forks: 3,
      primaryLanguage: { name: "TypeScript" },
      topics: ["nodejs", "typescript"],
    },
  ],
  languages: [
    { name: "TypeScript", bytes: 8000, percentage: 80 },
    { name: "Python", bytes: 2000, percentage: 20 },
  ],
};

describe("GithubPanel", () => {
  it("renders nothing when snapshot is null or empty", () => {
    const { container, rerender } = render(<GithubPanel snapshot={null} />);
    expect(container).toBeEmptyDOMElement();

    rerender(<GithubPanel snapshot={{ ...sampleSnapshot, pinned: [], languages: [] }} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders profile, pinned repositories and aggregate languages securely", () => {
    render(<GithubPanel snapshot={sampleSnapshot} />);
    expect(screen.getByRole("heading", { level: 2, name: "GitHub activity" })).toBeInTheDocument();
    expect(screen.getByText(/8 public repositories/)).toBeInTheDocument();

    const repoLink = screen.getByRole("link", { name: /api-service/i });
    expect(repoLink).toHaveAttribute("href", "https://github.com/uhoh-vaibhav/api-service");
    expect(repoLink).toHaveAttribute("rel", "noopener noreferrer");

    expect(screen.getByText("12 stars · 3 forks")).toBeInTheDocument();
    expect(screen.getByText("80%")).toBeInTheDocument();
  });
});
