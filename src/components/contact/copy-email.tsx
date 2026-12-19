"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Clickable public email alongside a one-click copy action with live announcement (spec 10).
 */
export function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!copied && !failed) return;
    const timer = window.setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [copied, failed]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setFailed(false);
    } catch {
      setFailed(true);
      setCopied(false);
    }
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <a
        href={`mailto:${email}`}
        className="inline-flex min-h-11 items-center font-mono text-small text-text-primary underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
      >
        {email}
      </a>
      <Button variant="secondary" size="md" onClick={handleCopy} aria-label="Copy email address">
        {copied ? "Copied" : "Copy email"}
      </Button>
      <span className="sr-only" aria-live="polite">
        {copied ? `${email} copied to clipboard.` : failed ? "Could not copy email." : ""}
      </span>
    </div>
  );
}
