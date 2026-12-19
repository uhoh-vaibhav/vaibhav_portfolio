/**
 * Encoded phone codes stored exclusively in a client-side module (spec 8.6, NFR-05).
 * Keep `null` until you encode your real phone number with `encodePhoneCodes` in Phase 5.
 * Because this module is imported only inside a `"use client"` component and never read by
 * Server Components, literal digits never appear in HTML, RSC payloads, metadata or structured data.
 */
export const ENCODED_PHONE_CODES: readonly number[] | null = null;
