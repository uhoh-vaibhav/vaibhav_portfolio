import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExternalLink } from "@/components/ui/external-link";

describe("ExternalLink", () => {
  it("always opens in a new tab with secure rel attributes", () => {
    render(<ExternalLink href="https://example.com">Example</ExternalLink>);
    const link = screen.getByRole("link", { name: /example/i });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("announces the new-tab behavior for text links", () => {
    render(<ExternalLink href="https://example.com">Example</ExternalLink>);
    expect(screen.getByRole("link")).toHaveAccessibleName("Example, opens in a new tab");
  });

  it("gives icon-only links an accessible name that mentions the new tab", () => {
    render(
      <ExternalLink href="https://github.com/x" label="GitHub profile">
        <svg aria-hidden="true" />
      </ExternalLink>,
    );
    expect(screen.getByRole("link")).toHaveAccessibleName("GitHub profile, opens in a new tab");
  });

  it("cannot have its secure attributes overridden, even by a cast", () => {
    const unsafeProps = { target: "_self", rel: "" } as unknown as Record<string, never>;
    render(
      <ExternalLink href="https://example.com" {...unsafeProps}>
        Example
      </ExternalLink>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
