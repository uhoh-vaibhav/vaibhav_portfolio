import type { Metadata } from "next";
import { CopyEmail } from "@/components/contact/copy-email";
import { ContactForm } from "@/components/contact/contact-form";
import { PhoneReveal } from "@/components/contact/phone-reveal";
import { SocialLinks } from "@/components/layout/social-links";
import { AvailabilityPill } from "@/components/ui/availability-pill";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { PageHeader } from "@/components/ui/page-header";
import { ResumeActions } from "@/components/ui/resume-actions";
import { Section } from "@/components/ui/section";
import { getSocialLinks, site } from "@/content";
import { parsePublicEnv } from "@/lib/env";
import { getResumeInfo } from "@/lib/resume";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  path: "/contact",
  description: `Contact ${site.siteName} for backend or full-stack roles, internships and technical collaborations.`,
});

export default function ContactPage() {
  const { NEXT_PUBLIC_TURNSTILE_SITE_KEY: turnstileSiteKey } = parsePublicEnv({
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_ALLOW_INDEXING: process.env.NEXT_PUBLIC_ALLOW_INDEXING,
  });

  const contactSocials = getSocialLinks("contact");
  const resume = getResumeInfo(site.resume);

  return (
    <>
      <PageHeader
        eyebrow="// contact"
        title="Contact"
        description="The most reliable way to reach me is by email or through the message form below."
      />

      <Section aria-label="Contact details and form">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-8 lg:col-span-5">
            <div>
              <AvailabilityPill text={site.availabilityText} />
              <Heading level={2} className="mt-5">
                Direct channels
              </Heading>
              <p className="mt-3 text-text-secondary">
                Open to backend and full-stack opportunities, internships, and technical
                discussions.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-label uppercase text-text-muted">Email</p>
              <CopyEmail email={site.publicEmail} />
            </div>

            <PhoneReveal />

            {contactSocials.length > 0 ? (
              <div className="space-y-2">
                <p className="font-mono text-label uppercase text-text-muted">Profiles</p>
                <SocialLinks links={contactSocials} className="-ml-3" aria-label="Contact links" />
              </div>
            ) : null}

            {resume ? (
              <div className="space-y-3 border-t border-border-subtle pt-6">
                <p className="font-mono text-label uppercase text-text-muted">Resume</p>
                <ResumeActions resume={resume} size="md" />
              </div>
            ) : null}
          </div>

          <Card className="p-6 sm:p-8 lg:col-span-7">
            <Heading level={2} visual="h3" className="mb-2">
              Send a message
            </Heading>
            <p className="mb-6 text-small text-text-secondary">
              Messages are delivered directly to my inbox in plain text and are not stored on the
              site.
            </p>
            <ContactForm publicEmail={site.publicEmail} turnstileSiteKey={turnstileSiteKey} />
          </Card>
        </div>
      </Section>
    </>
  );
}
