import type { ReactNode } from "react";
import { Container } from "./container";
import { Heading } from "./heading";

/** Standard page title block: one H1 per page (spec 18). */
export function PageHeader({
  title,
  description,
  eyebrow,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-border-subtle pb-12 pt-14 sm:pb-16 sm:pt-20">
      <Container>
        {eyebrow ? (
          <p className="mb-4 font-mono text-label uppercase text-accent">{eyebrow}</p>
        ) : null}
        <Heading level={1}>{title}</Heading>
        {description ? (
          <p className="mt-5 max-w-[60ch] text-body-lg text-text-secondary">{description}</p>
        ) : null}
        {children}
      </Container>
    </header>
  );
}
