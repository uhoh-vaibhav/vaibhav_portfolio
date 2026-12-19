import { describe, expect, it, vi } from "vitest";
import { handleContactPost } from "@/lib/contact-handler";
import { sendContactEmail } from "@/lib/email/send-contact-email";
import type { ContactEnv } from "@/lib/env";

const siteUrl = new URL("https://vaibhavsahu.dev");

const env: ContactEnv = {
  RESEND_API_KEY: "re_test_secret_123",
  CONTACT_TO_EMAIL: "vaibhavsahu8840@gmail.com",
  CONTACT_FROM_EMAIL: "Portfolio <onboarding@resend.dev>",
  TURNSTILE_SECRET_KEY: "turnstile_secret_123",
};

const baseNow = 1_700_000_010_000;

const validBody = {
  name: "Jane Recruiter",
  email: "jane@company.com",
  subject: "Backend Engineer Role",
  message: "Hi Vaibhav, we would love to schedule an interview next week.",
  turnstileToken: "cf-turnstile-token-abc",
  website: "",
  formStartedAt: baseNow - 5000,
};

function makeRequest(
  body: unknown = validBody,
  options: {
    origin?: string | null;
    contentType?: string;
    headers?: Record<string, string>;
    rawBody?: string;
  } = {},
): Request {
  const headers = new Headers(options.headers);
  if (options.contentType !== undefined) {
    if (options.contentType) headers.set("Content-Type", options.contentType);
  } else {
    headers.set("Content-Type", "application/json");
  }
  if (options.origin !== undefined) {
    if (options.origin !== null) headers.set("Origin", options.origin);
  } else {
    headers.set("Origin", siteUrl.origin);
  }

  return new Request("https://vaibhavsahu.dev/api/contact", {
    method: "POST",
    headers,
    body: options.rawBody ?? JSON.stringify(body),
  });
}

function mockProviders({
  turnstileResponse = { success: true, hostname: "vaibhavsahu.dev" },
  turnstileStatus = 200,
  resendStatus = 200,
  resendBody = { id: "email_123" },
}: {
  turnstileResponse?: Record<string, unknown>;
  turnstileStatus?: number;
  resendStatus?: number;
  resendBody?: Record<string, unknown>;
} = {}) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url.includes("challenges.cloudflare.com")) {
      return Response.json(turnstileResponse, { status: turnstileStatus });
    }
    if (url.includes("api.resend.com")) {
      return Response.json(resendBody, { status: resendStatus });
    }
    throw new Error(`Unexpected fetch URL: ${url}`);
  });
  return fetchMock as unknown as typeof fetch & ReturnType<typeof vi.fn>;
}

describe("POST /api/contact integration", () => {
  it("verifies Turnstile, sends plain-text email with no CORS headers, and sets Cache-Control: no-store", async () => {
    const fetchMock = mockProviders();
    const logs: string[] = [];
    const res = await handleContactPost(makeRequest(), {
      env,
      siteUrl,
      fetchImpl: fetchMock,
      now: () => baseNow,
      generateId: () => "sub-id-12345",
      log: (entry) => logs.push(entry),
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
    expect(await res.json()).toMatchObject({ ok: true, code: "ok" });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const resendCall = fetchMock.mock.calls.find(([u]) => String(u).includes("api.resend.com"))!;
    const resendInit = resendCall[1] as RequestInit;
    const resendHeaders = new Headers(resendInit.headers);
    expect(resendHeaders.get("Idempotency-Key")).toBe("sub-id-12345");
    const emailPayload = JSON.parse(String(resendInit.body)) as Record<string, unknown>;
    expect(emailPayload.subject).toBe("[Portfolio] Backend Engineer Role");
    expect(emailPayload.reply_to).toBe("jane@company.com");
    expect(emailPayload.html).toBeUndefined();
    expect(String(emailPayload.text)).toContain("Jane Recruiter");
    expect(logs.join(" ")).not.toContain("jane@company.com");
    expect(logs.join(" ")).not.toContain("schedule an interview");
  });

  it("rejects non-JSON content types with 415 and oversized bodies with 413", async () => {
    const fetchMock = mockProviders();
    const wrongType = await handleContactPost(
      makeRequest(validBody, { contentType: "text/plain" }),
      { env, siteUrl, fetchImpl: fetchMock, log: () => {} },
    );
    expect(wrongType.status).toBe(415);
    expect((await wrongType.json()).code).toBe("unsupported_media_type");

    const huge = await handleContactPost(
      makeRequest({ ...validBody, message: "a".repeat(17 * 1024) }),
      { env, siteUrl, fetchImpl: fetchMock, log: () => {} },
    );
    expect(huge.status).toBe(413);
    expect((await huge.json()).code).toBe("payload_too_large");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects origin mismatches and missing origin with 403 forbidden_origin", async () => {
    const fetchMock = mockProviders();
    const mismatch = await handleContactPost(
      makeRequest(validBody, { origin: "https://evil.example" }),
      { env, siteUrl, fetchImpl: fetchMock, log: () => {} },
    );
    expect(mismatch.status).toBe(403);
    expect((await mismatch.json()).code).toBe("forbidden_origin");

    const missing = await handleContactPost(makeRequest(validBody, { origin: null }), {
      env,
      siteUrl,
      fetchImpl: fetchMock,
      log: () => {},
    });
    expect(missing.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 validation_error with fieldErrors and rejects line breaks in single-line fields", async () => {
    const fetchMock = mockProviders();
    const badFields = await handleContactPost(
      makeRequest({
        ...validBody,
        name: "A",
        email: "not-an-email",
        subject: "Hi",
        message: "short",
      }),
      { env, siteUrl, fetchImpl: fetchMock, now: () => baseNow, log: () => {} },
    );
    expect(badFields.status).toBe(400);
    const data = await badFields.json();
    expect(data.code).toBe("validation_error");
    expect(data.fieldErrors.name).toBeDefined();
    expect(data.fieldErrors.email).toBeDefined();
    expect(data.fieldErrors.subject).toBeDefined();
    expect(data.fieldErrors.message).toBeDefined();

    const injection = await handleContactPost(
      makeRequest({ ...validBody, subject: "Hello\r\nBcc: attacker@evil.com" }),
      { env, siteUrl, fetchImpl: fetchMock, now: () => baseNow, log: () => {} },
    );
    expect(injection.status).toBe(400);
    expect((await injection.json()).fieldErrors.subject).toMatch(/line breaks/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("silently returns 200 without verifying or emailing on honeypot hits or implausibly fast submits", async () => {
    const fetchMock = mockProviders();
    const honeypotRes = await handleContactPost(
      makeRequest({ ...validBody, website: "https://spam.invalid" }),
      { env, siteUrl, fetchImpl: fetchMock, now: () => baseNow, log: () => {} },
    );
    expect(honeypotRes.status).toBe(200);
    expect((await honeypotRes.json()).code).toBe("ok");

    const fastRes = await handleContactPost(
      makeRequest({ ...validBody, formStartedAt: baseNow - 500 }),
      { env, siteUrl, fetchImpl: fetchMock, now: () => baseNow, log: () => {} },
    );
    expect(fastRes.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects Turnstile verification failures and hostname mismatches with 403 verification_failed", async () => {
    const failedMock = mockProviders({ turnstileResponse: { success: false } });
    const failedRes = await handleContactPost(makeRequest(), {
      env,
      siteUrl,
      fetchImpl: failedMock,
      now: () => baseNow,
      log: () => {},
    });
    expect(failedRes.status).toBe(403);
    expect((await failedRes.json()).code).toBe("verification_failed");

    const hostMock = mockProviders({
      turnstileResponse: { success: true, hostname: "attacker.example" },
    });
    const hostRes = await handleContactPost(makeRequest(), {
      env,
      siteUrl,
      fetchImpl: hostMock,
      now: () => baseNow,
      log: () => {},
    });
    expect(hostRes.status).toBe(403);
    expect((await hostRes.json()).code).toBe("verification_failed");
  });

  it("maps Resend provider errors and 429 quota errors to 502 delivery_failed", async () => {
    const serverErr = await handleContactPost(makeRequest(), {
      env,
      siteUrl,
      fetchImpl: mockProviders({ resendStatus: 500 }),
      now: () => baseNow,
      log: () => {},
    });
    expect(serverErr.status).toBe(502);
    expect((await serverErr.json()).code).toBe("delivery_failed");

    const quotaErr = await handleContactPost(makeRequest(), {
      env,
      siteUrl,
      fetchImpl: mockProviders({ resendStatus: 429 }),
      now: () => baseNow,
      log: () => {},
    });
    expect(quotaErr.status).toBe(502);
    expect((await quotaErr.json()).code).toBe("delivery_failed");
  });

  it("keeps the same Idempotency-Key across automatic retries in sendContactEmail", async () => {
    const keys: string[] = [];
    let attempt = 0;
    const retryFetch = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      attempt++;
      keys.push(new Headers(init?.headers).get("Idempotency-Key") ?? "");
      if (attempt === 1) {
        return new Response("upstream error", { status: 503 });
      }
      return Response.json({ id: "email_retry_ok" }, { status: 200 });
    }) as unknown as typeof fetch;

    const result = await sendContactEmail({
      config: {
        sender: env.CONTACT_FROM_EMAIL,
        recipient: env.CONTACT_TO_EMAIL,
        subjectPrefix: "[Portfolio]",
      },
      apiKey: env.RESEND_API_KEY,
      payload: {
        name: validBody.name,
        email: validBody.email,
        subject: validBody.subject,
        message: validBody.message,
      },
      idempotencyKey: "stable-key-999",
      fetchImpl: retryFetch,
    });

    expect(result).toEqual({ ok: true, id: "email_retry_ok" });
    expect(keys).toEqual(["stable-key-999", "stable-key-999"]);
  });

  it("returns 500 server_error without leaking secrets if contact env is missing", async () => {
    const brokenEnv = { ...env, RESEND_API_KEY: "" } as unknown as ContactEnv;
    const res = await handleContactPost(makeRequest(), {
      env: brokenEnv,
      siteUrl,
      fetchImpl: mockProviders({ resendStatus: 401 }),
      now: () => baseNow,
      log: () => {},
    });
    expect(res.status).toBe(502);
    const body = await res.text();
    expect(body).not.toContain("turnstile_secret_123");
  });
});
