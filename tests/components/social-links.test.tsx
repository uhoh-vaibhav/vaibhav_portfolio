import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SocialLinks } from "@/components/layout/social-links";

describe("SocialLinks", () => {
  it("renders nothing when no profile is configured", () => {
    const { container } = render(<SocialLinks links={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders configured profiles with accessible names", () => {
    render(
      <SocialLinks
        links={[
          { id: "github", label: "GitHub profile", url: "https://github.com/uhoh-vaibhav" },
          { id: "email", label: "Email", url: "mailto:vaibhavsahu8840@gmail.com" },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(
      screen.getByRole("link", { name: "GitHub profile, opens in a new tab" }),
    ).toHaveAttribute("href", "https://github.com/uhoh-vaibhav");
  });

  it("opens external profiles in a new tab securely but not the mail link", () => {
    render(
      <SocialLinks
        links={[
          {
            id: "linkedin",
            label: "LinkedIn profile",
            url: "https://www.linkedin.com/in/vaibhav-sahu8840",
          },
          { id: "email", label: "Email", url: "mailto:vaibhavsahu8840@gmail.com" },
        ]}
      />,
    );
    const linkedin = screen.getByRole("link", { name: /LinkedIn profile/ });
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");

    const email = screen.getByRole("link", { name: "Email" });
    expect(email).not.toHaveAttribute("target");
  });
});
