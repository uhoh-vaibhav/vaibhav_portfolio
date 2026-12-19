import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PhoneReveal } from "@/components/contact/phone-reveal";
import { encodePhoneCodes } from "@/lib/phone-codec";

describe("PhoneReveal", () => {
  it("renders nothing when no encoded phone codes exist", () => {
    const { container } = render(<PhoneReveal encodedCodes={null} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("does not expose the decoded phone number until clicked, then renders a tel: link", async () => {
    const sample = "+91 98765 43210";
    const { container } = render(<PhoneReveal encodedCodes={encodePhoneCodes(sample)} />);

    expect(container.textContent).not.toContain("98765");
    expect(container.textContent).not.toContain("43210");

    const button = screen.getByRole("button", { name: "Reveal phone number" });
    await userEvent.click(button);

    const link = screen.getByRole("link", { name: sample });
    expect(link).toHaveAttribute("href", "tel:+919876543210");
  });
});
