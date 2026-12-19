import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ConfidentialityNotice,
  DEFAULT_CONFIDENTIALITY_MESSAGE,
} from "@/components/mdx/confidentiality-notice";
import { ResearchCard } from "@/components/sections/research-card";
import { SkillsSection } from "@/components/sections/skill-group";
import { ExperienceCaseStudyTemplate } from "@/components/templates/experience-case-study-template";
import { ResumeActions } from "@/components/ui/resume-actions";
import type { Experience, Research } from "@/content/schemas";

const sampleJobiffi: Experience = {
  slug: "jobiffi",
  organization: "Jobiffi",
  roleTitle: "Backend Developer Intern",
  type: "internship",
  startDate: "2026-05",
  endDate: "2026-07",
  status: "completed",
  overview: "Contribution-level internship overview.",
  technologies: ["Node.js", "Express", "MongoDB Atlas"],
  responsibilities: ["Contributed to REST endpoints."],
  contributions: ["Integrated Google OAuth sign-in."],
  challenges: ["Balancing rate-limit rules with client retries."],
  learnings: ["Consistent error contracts simplify frontend integration."],
  placeholder: false,
};

const sampleResearch: Research = {
  title: "Exact Paper Title From IEEE Xplore",
  conference: "IEEE CI2A 2026",
  status: "published-ieee-xplore",
  xploreUrl: "https://ieeexplore.ieee.org/document/1234567",
  doi: "10.1109/CI2A.2026.1234567",
  authorshipNote: "Co-author",
  keywords: ["Security", "Backend"],
};

describe("ConfidentialityNotice", () => {
  it("renders the default confidentiality wording", () => {
    render(<ConfidentialityNotice />);
    expect(screen.getByText(DEFAULT_CONFIDENTIALITY_MESSAGE)).toBeInTheDocument();
  });

  it("allows overriding the message per page", () => {
    render(<ConfidentialityNotice message="Custom safe-to-publish notice." />);
    expect(screen.getByText("Custom safe-to-publish notice.")).toBeInTheDocument();
  });
});

describe("ExperienceCaseStudyTemplate", () => {
  it("renders ConfidentialityNotice, Internship contribution badge and ordered sections with no repo/screenshot links", () => {
    render(<ExperienceCaseStudyTemplate entry={sampleJobiffi} MdxBody={null} />);
    expect(screen.getByRole("heading", { level: 1, name: "Jobiffi" })).toBeInTheDocument();
    expect(screen.getByText("Internship contribution")).toBeInTheDocument();
    expect(screen.getByText(DEFAULT_CONFIDENTIALITY_MESSAGE)).toBeInTheDocument();
    expect(screen.getAllByText("May 2026 – July 2026").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Backend Developer Intern")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /github/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /live/i })).not.toBeInTheDocument();
  });
});

describe("ResumeActions", () => {
  it("renders nothing when resume is null", () => {
    const { container } = render(<ResumeActions resume={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders Download and View Resume actions from one path", () => {
    render(
      <ResumeActions
        resume={{
          href: "/resume/Vaibhav-Sahu-Resume.pdf",
          downloadName: "Vaibhav-Sahu-Resume.pdf",
          label: "Download Resume",
        }}
      />,
    );
    const download = screen.getByRole("link", { name: "Download Resume" });
    expect(download).toHaveAttribute("download", "Vaibhav-Sahu-Resume.pdf");
    const view = screen.getByRole("link", { name: "View Resume, opens in a new tab" });
    expect(view).toHaveAttribute("target", "_blank");
    expect(view).toHaveAttribute("rel", "noopener noreferrer");
  });
});

describe("ResearchCard", () => {
  it("links securely to IEEE Xplore and DOI", () => {
    render(<ResearchCard research={sampleResearch} />);
    expect(screen.getByText("Published in IEEE Xplore")).toBeInTheDocument();
    const xplore = screen.getByRole("link", { name: /IEEE Xplore/i });
    expect(xplore).toHaveAttribute("href", sampleResearch.xploreUrl);
    expect(xplore).toHaveAttribute("rel", "noopener noreferrer");
  });
});

describe("SkillsSection", () => {
  it("renders nothing in production mode when all groups are empty", () => {
    const { container } = render(
      <SkillsSection groups={[{ name: "Backend", items: [] }]} showDevPlaceholder={false} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("renders non-empty categories without ratings", () => {
    render(
      <SkillsSection
        groups={[
          { name: "Backend", items: [{ label: "Node.js" }, { label: "Express" }] },
          { name: "Empty", items: [] },
        ]}
      />,
    );
    expect(screen.getByText("Backend")).toBeInTheDocument();
    expect(screen.getByText("Node.js")).toBeInTheDocument();
    expect(screen.queryByText("Empty")).not.toBeInTheDocument();
  });
});
