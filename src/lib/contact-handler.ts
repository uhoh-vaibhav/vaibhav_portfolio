import { randomUUID } from "node:crypto";
import type { ZodError } from "zod";
import { getEmailConfig } from "@/lib/email/config";
import { sendContactEmail } from "@/lib/email/send-contact-email";
import { requireContactEnv, type ContactEnv } from "@/lib/env";
import {
  contactPayloadSchema,
  MAX_CONTACT_BODY_BYTES,
  MIN_FILL_TIME_MS,
} from "@/lib/security/contact-schema";
import { isAllowedOrigin } from "@/lib/security/origin";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { resolveSiteUrl } from "@/lib/site-url";

export type ContactApiCode =
  | "ok"
  | "validation_error"
  | "verification_failed"
  | "forbidden_origin"
  | "payload_too_large"
  | "unsupported_media_type"
  | "rate_limited"
  | "delivery_failed"
  | "server_error";

export type ContactApiResponse = {
  ok: boolean;
  code: ContactApiCode;
  message: string;
  fieldErrors?: Record<string, string>;
};

export type ContactHandlerDeps = {
  env?: ContactEnv;
  siteUrl?: URL;
  fetchImpl?: typeof fetch;
  now?: () => number;
  generateId?: () => string;
  log?: (outcome: string) => void;
};

function jsonResponse(body: ContactApiResponse, status: number): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function toFieldErrors(error: ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

function getIdempotencyKey(request: Request, generateId: () => string): string {
  const raw = request.headers.get("idempotency-key")?.trim();
  if (raw && /^[a-zA-Z0-9_-]{8,128}$/.test(raw)) {
    return raw;
  }
  return generateId();
}

function defaultLog(outcome: string): void {
  // Log outcome category and code only; never log message bodies, emails or phone numbers (spec 12.5).
  console.info(`[contact] outcome=${outcome}`);
}

/**
 * Handles `POST /api/contact` following the strict processing order in spec 12.1.
 */
export async function handleContactPost(
  request: Request,
  deps: ContactHandlerDeps = {},
): Promise<Response> {
  const log = deps.log ?? defaultLog;
  const fetchImpl = deps.fetchImpl ?? fetch;
  const now = deps.now ?? (() => Date.now());
  const generateId = deps.generateId ?? (() => randomUUID());

  try {
    // 1. Reject non-JSON content types (415) and oversized bodies (413).
    const contentType = request.headers.get("content-type");
    const mediaType = contentType?.split(";")[0]?.trim().toLowerCase();
    if (mediaType !== "application/json") {
      log("unsupported_media_type");
      return jsonResponse(
        {
          ok: false,
          code: "unsupported_media_type",
          message: "Content-Type must be application/json.",
        },
        415,
      );
    }

    const declaredLength = request.headers.get("content-length");
    if (declaredLength !== null) {
      const parsedLength = Number(declaredLength);
      if (Number.isFinite(parsedLength) && parsedLength > MAX_CONTACT_BODY_BYTES) {
        log("payload_too_large");
        return jsonResponse(
          {
            ok: false,
            code: "payload_too_large",
            message: "Request body exceeds the 16 KB limit.",
          },
          413,
        );
      }
    }

    const siteUrl = deps.siteUrl ?? resolveSiteUrl();

    // 2. Same-origin check (403 forbidden_origin).
    if (!isAllowedOrigin(request.headers.get("origin"), siteUrl)) {
      log("forbidden_origin");
      return jsonResponse(
        {
          ok: false,
          code: "forbidden_origin",
          message: "Cross-origin contact submissions are not allowed.",
        },
        403,
      );
    }

    const rawBytes = await request.arrayBuffer();
    if (rawBytes.byteLength > MAX_CONTACT_BODY_BYTES) {
      log("payload_too_large");
      return jsonResponse(
        {
          ok: false,
          code: "payload_too_large",
          message: "Request body exceeds the 16 KB limit.",
        },
        413,
      );
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(new TextDecoder().decode(rawBytes));
    } catch {
      log("validation_error");
      return jsonResponse(
        {
          ok: false,
          code: "validation_error",
          message: "Invalid JSON payload.",
          fieldErrors: {},
        },
        400,
      );
    }

    // 3. Validate against schema (400 validation_error).
    const parsed = contactPayloadSchema.safeParse(rawJson);
    if (!parsed.success) {
      log("validation_error");
      return jsonResponse(
        {
          ok: false,
          code: "validation_error",
          message: "Please check the highlighted fields and try again.",
          fieldErrors: toFieldErrors(parsed.error),
        },
        400,
      );
    }

    // 4. Honeypot filled or implausibly short fill time -> silent 200 without sending anything.
    const elapsedMs = now() - parsed.data.formStartedAt;
    if (parsed.data.website.trim().length > 0 || elapsedMs < MIN_FILL_TIME_MS) {
      log("honeypot_or_timing_ignored");
      return jsonResponse(
        {
          ok: true,
          code: "ok",
          message: "Thank you. Your message has been sent.",
        },
        200,
      );
    }

    const env = deps.env ?? requireContactEnv();
    const idempotencyKey = getIdempotencyKey(request, generateId);

    // 5. Verify Turnstile token server-side (403 verification_failed).
    const remoteIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      request.headers.get("cf-connecting-ip");

    const turnstile = await verifyTurnstileToken({
      token: parsed.data.turnstileToken,
      secretKey: env.TURNSTILE_SECRET_KEY,
      expectedHostname: siteUrl.hostname,
      remoteIp,
      idempotencyKey,
      fetchImpl,
    });

    if (!turnstile.ok) {
      log(turnstile.reason);
      return jsonResponse(
        {
          ok: false,
          code: "verification_failed",
          message: "Verification failed. Please complete the check again.",
        },
        403,
      );
    }

    // 6 & 7. Send sanitized plain-text email via Resend with stable idempotency key.
    const emailResult = await sendContactEmail({
      config: getEmailConfig(env),
      apiKey: env.RESEND_API_KEY,
      payload: parsed.data,
      idempotencyKey,
      fetchImpl,
    });

    if (!emailResult.ok) {
      log(`delivery_failed_${emailResult.status ?? "network"}`);
      return jsonResponse(
        {
          ok: false,
          code: "delivery_failed",
          message:
            "Unable to deliver your message right now. Please reach out directly using the email address on this page.",
        },
        502,
      );
    }

    // 8. Success.
    log("ok");
    return jsonResponse(
      {
        ok: true,
        code: "ok",
        message: "Thank you. Your message has been sent.",
      },
      200,
    );
  } catch {
    log("server_error");
    return jsonResponse(
      {
        ok: false,
        code: "server_error",
        message: "An unexpected error occurred. Please email directly instead.",
      },
      500,
    );
  }
}
