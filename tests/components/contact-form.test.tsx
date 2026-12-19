import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/contact/contact-form";
import { CopyEmail } from "@/components/contact/copy-email";

function setupTurnstileMock(tokenToIssue = "mock-turnstile-token") {
  const reset = vi.fn();
  const remove = vi.fn();
  const renderWidget = vi.fn((_el: HTMLElement, options: { callback: (token: string) => void }) => {
    options.callback(tokenToIssue);
    return "widget-1";
  });
  window.turnstile = { render: renderWidget, reset, remove };
  return { reset, remove, renderWidget };
}

describe("CopyEmail", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a mailto link and copies email on click", async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<CopyEmail email="vaibhavsahu8840@gmail.com" />);
    expect(screen.getByRole("link", { name: "vaibhavsahu8840@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:vaibhavsahu8840@gmail.com",
    );

    await userEvent.click(screen.getByRole("button", { name: "Copy email address" }));
    expect(writeText).toHaveBeenCalledWith("vaibhavsahu8840@gmail.com");
    expect(screen.getByRole("button", { name: "Copy email address" })).toHaveTextContent("Copied");
  });
});

describe("ContactForm", () => {
  afterEach(() => {
    delete window.turnstile;
    vi.restoreAllMocks();
  });

  it("focuses the first invalid field and shows inline validation messages", async () => {
    setupTurnstileMock();
    render(<ContactForm publicEmail="vaibhavsahu8840@gmail.com" turnstileSiteKey="site-key" />);

    await userEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(screen.getByLabelText(/Name/)).toHaveFocus();
    expect(screen.getByText(/Name must be between 2 and 80 characters/i)).toBeInTheDocument();
  });

  it("submits successfully and allows sending another message", async () => {
    setupTurnstileMock();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ ok: true, code: "ok", message: "Sent" }, { status: 200 }));

    render(<ContactForm publicEmail="vaibhavsahu8840@gmail.com" turnstileSiteKey="site-key" />);

    await userEvent.type(screen.getByLabelText(/Name/), "Jane Recruiter");
    await userEvent.type(screen.getByLabelText(/Email/), "jane@company.com");
    await userEvent.type(screen.getByLabelText(/Subject/), "Backend Opportunity");
    await userEvent.type(
      screen.getByLabelText(/Message/),
      "Hello Vaibhav, let us connect regarding a backend role.",
    );

    await userEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByText("Message sent")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Send another message" }));
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
  });

  it("handles non-JSON 429 responses cleanly with email fallback and Turnstile reset", async () => {
    const { reset } = setupTurnstileMock();
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Too Many Requests", {
        status: 429,
        headers: { "Content-Type": "text/plain" },
      }),
    );

    render(<ContactForm publicEmail="vaibhavsahu8840@gmail.com" turnstileSiteKey="site-key" />);

    await userEvent.type(screen.getByLabelText(/Name/), "Jane Recruiter");
    await userEvent.type(screen.getByLabelText(/Email/), "jane@company.com");
    await userEvent.type(screen.getByLabelText(/Subject/), "Backend Opportunity");
    await userEvent.type(
      screen.getByLabelText(/Message/),
      "Hello Vaibhav, let us connect regarding a backend role.",
    );

    await userEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText(/Too many submissions/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "vaibhavsahu8840@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:vaibhavsahu8840@gmail.com",
    );
    expect(reset).toHaveBeenCalledTimes(1);
  });
});
