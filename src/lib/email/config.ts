import type { ContactEnv } from "@/lib/env";

export type EmailConfig = {
  sender: string;
  recipient: string;
  subjectPrefix: string;
};

/**
 * Centralized email sender configuration (spec 14). Switching from the Resend sandbox
 * sender to a verified custom domain requires changing only environment variables.
 */
export function getEmailConfig(
  env: Pick<ContactEnv, "CONTACT_FROM_EMAIL" | "CONTACT_TO_EMAIL">,
): EmailConfig {
  return {
    sender: env.CONTACT_FROM_EMAIL,
    recipient: env.CONTACT_TO_EMAIL,
    subjectPrefix: "[Portfolio]",
  };
}
