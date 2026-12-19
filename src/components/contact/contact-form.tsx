"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { ContactApiResponse } from "@/lib/contact-handler";
import { hasLineBreak } from "@/lib/security/text-sanitize";
import { cn } from "@/lib/utils";
import { Field, fieldControlClasses } from "./field";
import { FormStatus } from "./form-status";
import { TurnstileWidget } from "./turnstile-widget";

type ContactFormProps = {
  publicEmail: string;
  turnstileSiteKey?: string;
};

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string;
};

const initialValues: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `contact-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function validateClientValues(
  values: FormValues,
  turnstileToken: string,
  requireTurnstile: boolean,
): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (hasLineBreak(values.name)) errors.name = "Name cannot contain line breaks.";
  else if (name.length < 2 || name.length > 80)
    errors.name = "Name must be between 2 and 80 characters.";

  if (hasLineBreak(values.email)) errors.email = "Email cannot contain line breaks.";
  else if (!EMAIL_PATTERN.test(email) || email.length > 254)
    errors.email = "Enter a valid email address.";

  if (hasLineBreak(values.subject)) errors.subject = "Subject cannot contain line breaks.";
  else if (subject.length < 3 || subject.length > 120)
    errors.subject = "Subject must be between 3 and 120 characters.";

  if (message.length < 10 || message.length > 4000) {
    errors.message = "Message must be between 10 and 4000 characters.";
  }

  if (requireTurnstile && !turnstileToken.trim()) {
    errors.turnstileToken = "Please complete the verification check.";
  }

  return errors;
}

/**
 * Contact form (FR-07, spec 7.7, 9.7, 12.1):
 * - Client-side validation for UX, moving focus to the first error field.
 * - Honeypot + mount timestamp (`formStartedAt`) + single-use Turnstile widget.
 * - Handles 400 fieldErrors, non-JSON 429 from platform WAF, 403/502/500 and network errors
 *   with plain-language messaging, automatic Turnstile reset and public email fallback.
 */
export function ContactForm({ publicEmail, turnstileSiteKey }: ContactFormProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const formStartedAtRef = useRef<number>(0);
  const idempotencyKeyRef = useRef<string>("");

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    formStartedAtRef.current = Date.now();
    idempotencyKeyRef.current = createIdempotencyKey();
  }, []);

  function focusFirstError(errors: Record<string, string>) {
    if (errors.name) nameRef.current?.focus();
    else if (errors.email) emailRef.current?.focus();
    else if (errors.subject) subjectRef.current?.focus();
    else if (errors.message) messageRef.current?.focus();
  }

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  function resetVerification() {
    setTurnstileToken("");
    setResetSignal((n) => n + 1);
    idempotencyKeyRef.current = createIdempotencyKey();
  }

  function handleSendAnother() {
    setValues(initialValues);
    setFieldErrors({});
    setStatusError(null);
    setSucceeded(false);
    formStartedAtRef.current = Date.now();
    resetVerification();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setStatusError(null);
    const clientErrors = validateClientValues(values, turnstileToken, Boolean(turnstileSiteKey));
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      focusFirstError(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current || createIdempotencyKey(),
        },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          subject: values.subject,
          message: values.message,
          turnstileToken,
          website: values.website,
          formStartedAt: formStartedAtRef.current || Date.now(),
        }),
      });

      if (response.status === 429) {
        setStatusError(
          "Too many submissions in a short period. Please wait a few minutes and try again.",
        );
        resetVerification();
        return;
      }

      const data = (await response.json().catch(() => null)) as ContactApiResponse | null;

      if (response.ok && data?.ok) {
        setSucceeded(true);
        setValues(initialValues);
        setTurnstileToken("");
        return;
      }

      if (response.status === 400 && data?.fieldErrors) {
        setFieldErrors(data.fieldErrors);
        focusFirstError(data.fieldErrors);
      }

      setStatusError(
        data?.message ?? "Unable to send your message right now. Please try again shortly.",
      );
      resetVerification();
    } catch {
      setStatusError("Network error while sending your message. Please try again.");
      resetVerification();
    } finally {
      setSubmitting(false);
    }
  }

  if (succeeded) {
    return (
      <div className="space-y-6">
        <FormStatus
          tone="success"
          message="Thanks for reaching out. Your note has been delivered and I will get back to you soon."
          fallbackEmail={publicEmail}
        />
        <Button variant="secondary" size="md" onClick={handleSendAnother}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {statusError ? (
        <FormStatus tone="error" message={statusError} fallbackEmail={publicEmail} />
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="contact-name" label="Name" required error={fieldErrors.name}>
          <input
            ref={nameRef}
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            disabled={submitting}
            value={values.name}
            onChange={(e) => updateField("name", e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
            className={cn(fieldControlClasses, fieldErrors.name && "border-danger")}
          />
        </Field>

        <Field id="contact-email" label="Email" required error={fieldErrors.email}>
          <input
            ref={emailRef}
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            disabled={submitting}
            value={values.email}
            onChange={(e) => updateField("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
            className={cn(fieldControlClasses, fieldErrors.email && "border-danger")}
          />
        </Field>
      </div>

      <Field id="contact-subject" label="Subject" required error={fieldErrors.subject}>
        <input
          ref={subjectRef}
          id="contact-subject"
          name="subject"
          type="text"
          required
          maxLength={120}
          disabled={submitting}
          value={values.subject}
          onChange={(e) => updateField("subject", e.target.value)}
          aria-invalid={Boolean(fieldErrors.subject)}
          aria-describedby={fieldErrors.subject ? "contact-subject-error" : undefined}
          className={cn(fieldControlClasses, fieldErrors.subject && "border-danger")}
        />
      </Field>

      <Field
        id="contact-message"
        label="Message"
        hint="Plain text, up to 4000 characters"
        required
        error={fieldErrors.message}
      >
        <textarea
          ref={messageRef}
          id="contact-message"
          name="message"
          rows={6}
          required
          maxLength={4000}
          disabled={submitting}
          value={values.message}
          onChange={(e) => updateField("message", e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={
            fieldErrors.message
              ? "contact-message-error contact-message-hint"
              : "contact-message-hint"
          }
          className={cn(fieldControlClasses, "resize-y", fieldErrors.message && "border-danger")}
        />
      </Field>

      {/* Honeypot field: hidden from human visitors and assistive tech. */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => updateField("website", e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <TurnstileWidget
          siteKey={turnstileSiteKey}
          resetSignal={resetSignal}
          onToken={(token) => {
            setTurnstileToken(token);
            if (fieldErrors.turnstileToken) {
              setFieldErrors((prev) => {
                const next = { ...prev };
                delete next.turnstileToken;
                return next;
              });
            }
          }}
          onExpire={() => setTurnstileToken("")}
          onError={() => {
            setTurnstileToken("");
            setStatusError("Verification check encountered an error. Please try again.");
          }}
        />
        {fieldErrors.turnstileToken ? (
          <p role="alert" className="text-small text-danger">
            {fieldErrors.turnstileToken}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          size="lg"
          disabled={submitting || !turnstileSiteKey}
          aria-busy={submitting}
        >
          {submitting ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 rounded-full border-2 border-on-accent/30 border-t-on-accent motion-safe:animate-spin"
              />
              Sending...
            </>
          ) : (
            "Send message"
          )}
        </Button>
      </div>
    </form>
  );
}
