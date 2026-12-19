import Link from "next/link";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon } from "@/components/ui/icons";

export type ProofFact = {
  label: string;
  value: string;
  href?: string;
  placeholder?: boolean;
};

/**
 * Proof strip on Home (spec 9.1): up to four verified facts shown only when real.
 * Renders nothing when no facts exist (absent data means absent UI).
 */
export function ProofStrip({ facts }: { facts: ProofFact[] }) {
  const visible = facts.slice(0, 4);
  if (visible.length === 0) return null;

  return (
    <section
      aria-label="Verified highlights"
      className="border-y border-border-subtle bg-surface-1/40"
    >
      <Container className="py-6 sm:py-8">
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((fact) => (
            <div key={`${fact.label}-${fact.value}`} className="flex flex-col gap-1">
              <dt className="font-mono text-label uppercase text-text-muted">{fact.label}</dt>
              <dd className="text-base font-medium text-text-primary">
                {fact.href ? (
                  <Link
                    href={fact.href}
                    className="inline-flex items-center gap-1.5 underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
                  >
                    <span>{fact.value}</span>
                    <ArrowRightIcon className="size-4 text-accent" />
                  </Link>
                ) : (
                  <span>{fact.value}</span>
                )}
                {fact.placeholder ? (
                  <span className="ml-2 font-mono text-label uppercase text-warning">
                    placeholder
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
