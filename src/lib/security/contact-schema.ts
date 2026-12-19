import { z } from "zod";
import { hasLineBreak, sanitizeMessage, sanitizeSingleLine } from "./text-sanitize";

export { hasLineBreak, sanitizeMessage, sanitizeSingleLine };

export const MAX_CONTACT_BODY_BYTES = 16 * 1024;
export const MIN_FILL_TIME_MS = 3000;

const singleLineField = (label: string, min: number, max: number) =>
  z
    .string()
    .refine((value) => !hasLineBreak(value), { message: `${label} cannot contain line breaks.` })
    .transform(sanitizeSingleLine)
    .pipe(
      z
        .string()
        .min(min, `${label} must be at least ${min} characters.`)
        .max(max, `${label} must be ${max} characters or fewer.`),
    );

export const contactPayloadSchema = z
  .object({
    name: singleLineField("Name", 2, 80),
    email: z
      .string()
      .refine((value) => !hasLineBreak(value), { message: "Email cannot contain line breaks." })
      .transform(sanitizeSingleLine)
      .pipe(
        z.email("Enter a valid email address.").max(254, "Email must be 254 characters or fewer."),
      ),
    subject: singleLineField("Subject", 3, 120),
    message: z
      .string()
      .transform(sanitizeMessage)
      .pipe(
        z
          .string()
          .min(10, "Message must be at least 10 characters.")
          .max(4000, "Message must be 4000 characters or fewer."),
      ),
    turnstileToken: z
      .string()
      .transform((v) => v.trim())
      .pipe(z.string().min(1, "Please complete the verification check.")),
    website: z.string().optional().default(""),
    formStartedAt: z.number().finite("Invalid form timing signal."),
  })
  .strict();

export type SanitizedContactPayload = z.infer<typeof contactPayloadSchema>;
