import { SocialLinks, type ConfiguredSocial } from "@/components/layout/social-links";
import { Reveal } from "@/components/motion/reveal";
import { AvailabilityPill } from "@/components/ui/availability-pill";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Section } from "@/components/ui/section";

type ContactBandProps = {
  email: string;
  availabilityText: string;
  socials: ConfiguredSocial[];
};

/**
 * Closing Home contact band (FR-02, spec 9.1):
 * public email, configured social profiles, availability, and CTA to `/contact`.
 */
export function ContactBand({ email, availabilityText, socials }: ContactBandProps) {
  return (
    <Section aria-labelledby="contact-band-heading" className="border-t border-border-subtle">
      <Reveal>
        <Card className="p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <AvailabilityPill text={availabilityText} />
              <Heading level={2} id="contact-band-heading" className="mt-5">
                Let&apos;s connect
              </Heading>
              <p className="mt-3 max-w-[56ch] text-body-lg text-text-secondary">
                Reach out regarding backend or full-stack roles, internships, or technical
                collaborations.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href={`mailto:${email}`}
                  className="font-mono text-small text-text-primary underline-offset-4 transition-colors hover:text-accent-hover hover:underline"
                >
                  {email}
                </a>
                <SocialLinks links={socials} aria-label="Social links" />
              </div>
            </div>

            <div className="flex lg:col-span-4 lg:justify-end">
              <ButtonLink href="/contact" size="lg">
                Contact me
                <ArrowRightIcon className="size-[1.1em]" />
              </ButtonLink>
            </div>
          </div>
        </Card>
      </Reveal>
    </Section>
  );
}
