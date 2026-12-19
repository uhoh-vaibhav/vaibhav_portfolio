import type { ReactNode } from "react";
import { Callout } from "@/components/ui/callout";

export const DEFAULT_CONFIDENTIALITY_MESSAGE =
  "This case study describes my contribution at a general level. It contains no proprietary " +
  "source code, internal screenshots, or confidential implementation details.";

type ConfidentialityNoticeProps = {
  message?: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Reusable confidentiality notice for experience case studies (spec 9.5, decision 18).
 * Default wording is used unless explicitly overridden per page.
 */
export function ConfidentialityNotice({
  message,
  children,
  className,
}: ConfidentialityNoticeProps) {
  return (
    <aside aria-label="Confidentiality notice" className={className}>
      <Callout tone="accent" title="Confidentiality notice">
        {children ?? message ?? DEFAULT_CONFIDENTIALITY_MESSAGE}
      </Callout>
    </aside>
  );
}
