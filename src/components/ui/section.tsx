import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Heading } from "./heading";

type SectionProps = HTMLAttributes<HTMLElement> & {
  /** Use `wide` for full-bleed showcases. */
  width?: "default" | "wide";
};

/** Page section with the standard vertical rhythm (4rem mobile to 8rem desktop). */
export function Section({ width = "default", className, children, ...props }: SectionProps) {
  return (
    <section className={cn("section-y", className)} {...props}>
      <Container size={width}>{children}</Container>
    </section>
  );
}

export function SectionHeader({
  id,
  title,
  description,
  eyebrow,
  className,
}: {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  /** Small mono label. Use only where it carries real information. */
  eyebrow?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-10 max-w-[68ch] sm:mb-14", className)}>
      {eyebrow ? (
        <p className="mb-3 font-mono text-label uppercase text-accent">{eyebrow}</p>
      ) : null}
      <Heading level={2} id={id}>
        {title}
      </Heading>
      {description ? <p className="mt-4 text-body-lg text-text-secondary">{description}</p> : null}
    </header>
  );
}
