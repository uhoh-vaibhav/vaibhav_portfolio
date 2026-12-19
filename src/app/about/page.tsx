import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { AvatarSlot } from "@/components/avatar/avatar-slot";
import { Reveal } from "@/components/motion/reveal";
import { ExperienceCard } from "@/components/sections/experience-card";
import { SkillsSection } from "@/components/sections/skill-group";
import { Timeline } from "@/components/sections/timeline";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { PageHeader } from "@/components/ui/page-header";
import { ResumeActions } from "@/components/ui/resume-actions";
import { Section, SectionHeader } from "@/components/ui/section";
import { Tag } from "@/components/ui/tag";
import {
  about,
  getExperiences,
  getTimeline,
  selectAchievements,
  selectCertifications,
  site,
  skillGroups,
  socialLinks,
} from "@/content";
import { getResumeInfo } from "@/lib/resume";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildPersonJsonLd } from "@/lib/seo/structured-data";
import { resolveSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  path: "/about",
  description: `Background, internship experience, technical skills and engineering interests of ${site.siteName}.`,
});

function monogram(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AboutPage() {
  const isProd = process.env.NODE_ENV === "production";
  const resume = getResumeInfo(site.resume);
  const timelineEntries = getTimeline();
  const visibleExperiences = getExperiences();
  const certifications = selectCertifications(about.certifications, { production: isProd });
  const achievements = selectAchievements(about.achievements, { production: isProd });

  return (
    <>
      <JsonLd data={buildPersonJsonLd({ siteUrl: resolveSiteUrl(), site, socials: socialLinks })} />
      <PageHeader
        eyebrow="// profile"
        title="About"
        description={`${site.designation} — focused on reliable backend systems, APIs, security, and full-stack delivery.`}
      />

      <Section aria-labelledby="intro-heading">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Heading level={2} id="intro-heading">
              Background
            </Heading>
            <p className="mt-5 max-w-[64ch] text-body-lg text-text-secondary">
              {about.summaryPlaceholder && isProd
                ? `${site.siteName} is a ${site.designation.toLowerCase()}.`
                : about.summary}
            </p>
            {about.summaryPlaceholder && !isProd ? (
              <p className="mt-3 font-mono text-label uppercase text-warning">
                Dev placeholder &middot; update src/content/about.ts
              </p>
            ) : null}

            <div className="mt-8">
              <Heading level={3} visual="h4">
                Technical interests
              </Heading>
              <ul className="mt-4 flex flex-wrap gap-2">
                {about.interests.map((interest) => (
                  <li key={interest}>
                    <Tag>{interest}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AvatarSlot
              src={site.avatar.src}
              alt={site.avatar.alt}
              decorative={site.avatar.decorative}
              monogram={monogram(site.siteName)}
            />
          </div>
        </div>
      </Section>

      {timelineEntries.length > 0 ? (
        <Section aria-labelledby="timeline-heading" className="border-t border-border-subtle">
          <SectionHeader
            id="timeline-heading"
            eyebrow="01 // journey"
            title="Timeline"
            description="Education, engineering experience and published milestones."
          />
          <Timeline entries={timelineEntries} />
        </Section>
      ) : null}

      {visibleExperiences.length > 0 ? (
        <Section
          id="experience"
          aria-labelledby="about-experience-heading"
          className="section-band"
        >
          <SectionHeader
            id="about-experience-heading"
            eyebrow="02 // experience"
            title="Internship experience"
            description="Contribution-level summary. Internal code, screenshots and proprietary metrics are omitted."
          />
          <div className="space-y-6">
            {visibleExperiences.map((entry, index) => (
              <Reveal key={entry.slug} delay={Math.min(index, 4) * 0.06}>
                <ExperienceCard experience={entry} />
              </Reveal>
            ))}
          </div>
        </Section>
      ) : (
        <div id="experience" />
      )}

      <SkillsSection
        groups={skillGroups}
        eyebrow="03 // skills"
        title="Skills by category"
        description="Grouped by domain with no arbitrary ratings or percentage bars."
        showDevPlaceholder={!isProd}
      />

      {certifications.length > 0 ? (
        <Section aria-labelledby="certifications-heading" className="border-t border-border-subtle">
          <SectionHeader
            id="certifications-heading"
            eyebrow="04 // credentials"
            title="Certifications"
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {certifications.map((cert) => (
              <Card key={`${cert.title}-${cert.issuer}`}>
                <Heading level={3} visual="h4">
                  {cert.title}
                </Heading>
                <p className="mt-1 text-small text-text-secondary">
                  {cert.issuer}
                  {cert.date ? ` · ${cert.date}` : ""}
                </p>
                {cert.credentialUrl ? (
                  <p className="mt-4">
                    <ExternalLink
                      href={cert.credentialUrl}
                      showIcon
                      className="inline-flex items-center gap-1 text-small font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline"
                    >
                      Verify credential
                    </ExternalLink>
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      {achievements.length > 0 ? (
        <Section aria-labelledby="achievements-heading" className="border-t border-border-subtle">
          <SectionHeader
            id="achievements-heading"
            eyebrow="05 // recognition"
            title="Achievements"
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {achievements.map((item) => (
              <Card key={item.title}>
                <Heading level={3} visual="h4">
                  {item.title}
                </Heading>
                {item.context || item.date ? (
                  <p className="mt-1 text-small text-text-secondary">
                    {[item.context, item.date].filter(Boolean).join(" · ")}
                  </p>
                ) : null}
              </Card>
            ))}
          </div>
        </Section>
      ) : null}

      <Section aria-labelledby="resume-heading" className="border-t border-border-subtle">
        <Card className="p-8 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <Heading level={2} id="resume-heading" visual="h3">
                Resume
              </Heading>
              <p className="mt-2 max-w-[54ch] text-text-secondary">
                {resume
                  ? "View the PDF directly in your browser or download a copy."
                  : "Place the final PDF at public/resume/Vaibhav-Sahu-Resume.pdf to enable Resume actions."}
              </p>
            </div>
            {resume ? (
              <ResumeActions resume={resume} />
            ) : !isProd ? (
              <Callout title="Resume PDF not yet added" className="max-w-md">
                Resume actions render automatically once <code>{site.resume.path}</code> exists
                under <code>public/</code>.
              </Callout>
            ) : null}
          </div>
        </Card>
      </Section>
    </>
  );
}
