import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { MobileMenu } from "@/components/layout/mobile-menu";

const links = [
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
];
const contact = { label: "Contact", href: "/contact" };
const socials = [
  { id: "github" as const, label: "GitHub profile", url: "https://github.com/uhoh-vaibhav" },
];

function setup(overrides: Partial<React.ComponentProps<typeof MobileMenu>> = {}) {
  const onClose = vi.fn();
  const returnFocusTo = createRef<HTMLElement>();
  const utils = render(
    <>
      <button ref={returnFocusTo as React.RefObject<HTMLButtonElement>}>menu toggle</button>
      <MobileMenu
        open
        onClose={onClose}
        links={links}
        contact={contact}
        socials={socials}
        resume={null}
        pathname="/about"
        returnFocusTo={returnFocusTo}
        {...overrides}
      />
    </>,
  );
  return { onClose, returnFocusTo, ...utils };
}

describe("MobileMenu", () => {
  it("renders nothing while closed", () => {
    setup({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("is an accessible modal dialog and moves focus to the close button", () => {
    setup();
    const dialog = screen.getByRole("dialog", { name: "Site menu" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveFocus();
  });

  it("closes on Escape", async () => {
    const { onClose } = setup();
    await userEvent.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes when a navigation link is chosen", async () => {
    const { onClose } = setup();
    await userEvent.click(screen.getByRole("link", { name: "Projects" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("marks the current page", () => {
    setup();
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Projects" })).not.toHaveAttribute("aria-current");
  });

  it("traps focus: Tab from the last control wraps to the first, Shift+Tab does the reverse", async () => {
    setup();
    const closeButton = screen.getByRole("button", { name: "Close menu" });
    const lastLink = screen.getByRole("link", { name: /GitHub profile/ });

    lastLink.focus();
    await userEvent.tab();
    expect(closeButton).toHaveFocus();

    await userEvent.tab({ shift: true });
    expect(lastLink).toHaveFocus();
  });

  it("locks page scroll while open and restores it, and focus, on close", () => {
    document.body.style.overflow = "";
    const { rerender, returnFocusTo, onClose } = setup();
    expect(document.body.style.overflow).toBe("hidden");

    rerender(
      <>
        <button ref={returnFocusTo as React.RefObject<HTMLButtonElement>}>menu toggle</button>
        <MobileMenu
          open={false}
          onClose={onClose}
          links={links}
          contact={contact}
          socials={socials}
          resume={null}
          pathname="/about"
          returnFocusTo={returnFocusTo}
        />
      </>,
    );
    expect(document.body.style.overflow).toBe("");
    expect(screen.getByRole("button", { name: "menu toggle" })).toHaveFocus();
  });

  it("shows the resume action only when a resume is available", () => {
    const { unmount } = setup();
    expect(screen.queryByRole("link", { name: /resume/i })).not.toBeInTheDocument();
    unmount();

    setup({ resume: { href: "/resume/cv.pdf", downloadName: "cv.pdf", label: "Download Resume" } });
    expect(screen.getByRole("link", { name: "Download Resume" })).toHaveAttribute(
      "href",
      "/resume/cv.pdf",
    );
  });
});
