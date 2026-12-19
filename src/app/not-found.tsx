import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";

export default function NotFound() {
  return (
    <Container className="py-24 sm:py-32">
      <p className="font-mono text-label uppercase text-accent">404 &middot; route not found</p>
      <Heading level={1} className="mt-4">
        This page doesn&apos;t exist
      </Heading>
      <p className="mt-5 max-w-[56ch] text-body-lg text-text-secondary">
        The link may be outdated or mistyped. Try one of these instead.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/" size="lg">
          Go to Home
        </ButtonLink>
        <ButtonLink href="/projects" variant="secondary" size="lg">
          View projects
        </ButtonLink>
        <ButtonLink href="/contact" variant="outline" size="lg">
          Contact
        </ButtonLink>
      </div>
    </Container>
  );
}
