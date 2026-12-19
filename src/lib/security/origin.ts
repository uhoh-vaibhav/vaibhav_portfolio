/**
 * Verifies that the browser's `Origin` header matches the expected canonical site origin
 * (spec 12.1 step 2). Missing, `"null"` or mismatched origins are rejected.
 */
export function isAllowedOrigin(
  originHeader: string | null,
  expectedOrigin: URL | string,
): boolean {
  if (!originHeader || originHeader === "null") return false;
  try {
    const incoming = new URL(originHeader);
    const expected = typeof expectedOrigin === "string" ? new URL(expectedOrigin) : expectedOrigin;
    return incoming.origin === expected.origin;
  } catch {
    return false;
  }
}
