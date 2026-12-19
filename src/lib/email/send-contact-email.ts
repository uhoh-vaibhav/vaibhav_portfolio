import type { SanitizedContactPayload } from "@/lib/security/contact-schema";
import type { EmailConfig } from "./config";

const RESEND_EMAILS_URL = "https://api.resend.com/emails";

export type SendContactEmailInput = {
  config: EmailConfig;
  apiKey: string;
  payload: Pick<SanitizedContactPayload, "name" | "email" | "subject" | "message">;
  idempotencyKey: string;
  maxAttempts?: number;
  fetchImpl?: typeof fetch;
};

export type SendContactEmailResult =
  { ok: true; id?: string } | { ok: false; code: "delivery_failed"; status?: number };

export function formatContactPlainText(
  config: EmailConfig,
  payload: Pick<SanitizedContactPayload, "name" | "email" | "subject" | "message">,
): { subject: string; text: string } {
  return {
    subject: `${config.subjectPrefix} ${payload.subject}`,
    text: [
      "New portfolio contact submission",
      "",
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      `Subject: ${payload.subject}`,
      "",
      "Message:",
      payload.message,
    ].join("\n"),
  };
}

/**
 * Sends a plain-text contact notification via Resend with a per-submission idempotency key
 * that stays stable across automatic retries (spec 12.1 step 7, spec 14).
 */
export async function sendContactEmail({
  config,
  apiKey,
  payload,
  idempotencyKey,
  maxAttempts = 2,
  fetchImpl = fetch,
}: SendContactEmailInput): Promise<SendContactEmailResult> {
  const { subject, text } = formatContactPlainText(config, payload);
  const body = JSON.stringify({
    from: config.sender,
    to: [config.recipient],
    reply_to: payload.email,
    subject,
    text,
  });

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetchImpl(RESEND_EMAILS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body,
        cache: "no-store",
      });

      if (response.ok) {
        const data = (await response.json().catch(() => ({}))) as { id?: string };
        return { ok: true, id: data.id };
      }

      // Only retry transient 5xx responses; 4xx (including 429 quota) should fail fast.
      if (response.status >= 500 && attempt < maxAttempts) {
        continue;
      }

      return { ok: false, code: "delivery_failed", status: response.status };
    } catch {
      if (attempt < maxAttempts) {
        continue;
      }
      return { ok: false, code: "delivery_failed" };
    }
  }

  return { ok: false, code: "delivery_failed" };
}
