const MASK_OFFSET = 73;

/**
 * Reversible non-literal encoding for click-to-reveal phone storage in a client chunk (spec 8.6).
 * Anti-scraping hygiene only: keeps literal digits out of HTML, RSC payloads and source text.
 */
export function encodePhoneCodes(phone: string): number[] {
  return Array.from(phone).map((char, index) => char.charCodeAt(0) ^ (MASK_OFFSET + (index % 17)));
}

export function decodePhoneCodes(codes: readonly number[]): string {
  return codes
    .map((code, index) => String.fromCharCode(code ^ (MASK_OFFSET + (index % 17))))
    .join("");
}
