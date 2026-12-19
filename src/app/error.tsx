"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container className="py-24 sm:py-32">
      <p className="font-mono text-label uppercase text-danger">Unexpected error</p>
      <Heading level={1} className="mt-4">
        Something went wrong
      </Heading>
      <p className="mt-5 max-w-[56ch] text-body-lg text-text-secondary">
        The page could not be displayed. Try again, or go back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={buttonClasses({ size: "lg" })}>
          Try again
        </button>
        <Link href="/" className={buttonClasses({ variant: "secondary", size: "lg" })}>
          Go to Home
        </Link>
      </div>
    </Container>
  );
}
