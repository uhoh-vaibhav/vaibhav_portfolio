import { cn } from "@/lib/utils";

type FormStatusProps = {
  tone: "success" | "error";
  message: string;
  fallbackEmail: string;
  className?: string;
};

/**
 * Live status region for contact submission feedback (spec 7.7, 9.7, 12.1).
 * Every non-success state displays the public email as an immediate fallback.
 */
export function FormStatus({ tone, message, fallbackEmail, className }: FormStatusProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "rounded-lg border p-4 text-small",
        tone === "success"
          ? "border-accent/50 bg-accent-subtle text-text-primary"
          : "border-danger/60 bg-surface-2 text-text-primary",
        className,
      )}
    >
      <p className={tone === "error" ? "font-medium text-danger" : "font-medium text-accent"}>
        {tone === "success" ? "Message sent" : "Could not send message"}
      </p>
      <p className="mt-1 text-text-secondary">{message}</p>
      {tone === "error" ? (
        <p className="mt-2 text-text-secondary">
          Direct email fallback:{" "}
          <a
            href={`mailto:${fallbackEmail}`}
            className="font-mono text-accent underline-offset-4 hover:text-accent-hover hover:underline"
          >
            {fallbackEmail}
          </a>
        </p>
      ) : null}
    </div>
  );
}
