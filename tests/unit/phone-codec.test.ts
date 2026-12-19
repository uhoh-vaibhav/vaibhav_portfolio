import { describe, expect, it } from "vitest";
import { decodePhoneCodes, encodePhoneCodes } from "@/lib/phone-codec";

describe("phone codec", () => {
  it("round-trips phone numbers without storing literal digits in encoded codes", () => {
    const sample = "+91 98765 43210";
    const codes = encodePhoneCodes(sample);
    expect(JSON.stringify(codes)).not.toContain("98765");
    expect(JSON.stringify(codes)).not.toContain("43210");
    expect(decodePhoneCodes(codes)).toBe(sample);
  });
});
