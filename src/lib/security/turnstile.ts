const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const CLOUDFLARE_DUMMY_SECRET_PREFIX = "1x00000000000000000000";

export type TurnstileVerifyResult =
  | { ok: true; hostname?: string }
  | { ok: false; reason: "verification_failed" | "hostname_mismatch" | "provider_error" };

type TurnstileSiteverifyResponse = {
  success?: boolean;
  hostname?: string;
  "error-codes"?: string[];
};

export type VerifyTurnstileInput = {
  token: string;
  secretKey: string;
  expectedHostname: string;
  remoteIp?: string | null;
  idempotencyKey?: string;
  fetchImpl?: typeof fetch;
};

/**
 * Verifies a single-use Cloudflare Turnstile token server-side (spec 12.1 step 5, spec 26)
 * and confirms the returned hostname matches the site hostname.
 */
export async function verifyTurnstileToken({
  token,
  secretKey,
  expectedHostname,
  remoteIp,
  idempotencyKey,
  fetchImpl = fetch,
}: VerifyTurnstileInput): Promise<TurnstileVerifyResult> {
  const form = new URLSearchParams();
  form.set("secret", secretKey);
  form.set("response", token);
  if (remoteIp) form.set("remoteip", remoteIp);
  if (idempotencyKey) form.set("idempotency_key", idempotencyKey);

  let response: Response;
  try {
    response = await fetchImpl(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
      cache: "no-store",
    });
  } catch {
    return { ok: false, reason: "provider_error" };
  }

  if (!response.ok) {
    return { ok: false, reason: "provider_error" };
  }

  let data: TurnstileSiteverifyResponse;
  try {
    data = (await response.json()) as TurnstileSiteverifyResponse;
  } catch {
    return { ok: false, reason: "provider_error" };
  }

  if (!data.success) {
    return { ok: false, reason: "verification_failed" };
  }

  const returnedHost = data.hostname?.toLowerCase();
  const expectedHost = expectedHostname.toLowerCase();
  const isDevDummySecret =
    process.env.NODE_ENV !== "production" &&
    secretKey.startsWith(CLOUDFLARE_DUMMY_SECRET_PREFIX) &&
    returnedHost === "example.com";

  if (!isDevDummySecret && (!returnedHost || returnedHost !== expectedHost)) {
    return { ok: false, reason: "hostname_mismatch" };
  }

  return { ok: true, hostname: data.hostname };
}
