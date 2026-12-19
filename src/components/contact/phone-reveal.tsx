"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { decodePhoneCodes } from "@/lib/phone-codec";
import { cn } from "@/lib/utils";
import { ENCODED_PHONE_CODES } from "./encoded-phone";

type PhoneRevealProps = {
  /** Optional override primarily for unit tests; defaults to the client-chunk encoded codes. */
  encodedCodes?: readonly number[] | null;
  className?: string;
};

function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/**
 * Click-to-reveal phone control (FR-08, spec 8.6, 16):
 * - Decodes only on explicit user click in the browser.
 * - Renders nothing when no phone codes are configured ("absent data means absent UI").
 */
export function PhoneReveal({ encodedCodes = ENCODED_PHONE_CODES, className }: PhoneRevealProps) {
  const [revealed, setRevealed] = useState<string | null>(null);

  if (!encodedCodes || encodedCodes.length === 0) {
    return null;
  }

  function handleReveal() {
    if (!encodedCodes) return;
    setRevealed(decodePhoneCodes(encodedCodes));
  }

  return (
    <div className={cn("min-h-11", className)}>
      {revealed ? (
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={toTelHref(revealed)}
            className="inline-flex min-h-11 items-center font-mono text-small text-accent underline-offset-4 hover:text-accent-hover hover:underline"
          >
            {revealed}
          </a>
        </div>
      ) : (
        <Button variant="secondary" size="md" onClick={handleReveal}>
          Reveal phone number
        </Button>
      )}
    </div>
  );
}
