import { AvatarSlot } from "@/components/avatar/avatar-slot";
import { Reveal } from "@/components/motion/reveal";
import { AvailabilityPill } from "@/components/ui/availability-pill";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon, DownloadIcon } from "@/components/ui/icons";
import { site } from "@/content";
import { getResumeInfo } from "@/lib/resume";
import { HeroBackground } from "./hero-background";

function monogram(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Hero (FR-01). The name and introduction are plain server-rendered text with no entrance
 * animation, so they can never delay Largest Contentful Paint. Only the availability pill and
 * the actions animate in.
 */
export function Hero() {
  const resume = getResumeInfo(site.resume);

  return (
    <section aria-labelledby="hero-heading" className="relative isolate">
      <HeroBackground />
      <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-28">
        <div className="lg:col-span-7">
          <Reveal>
            <AvailabilityPill text={site.availabilityText} />
          </Reveal>

          <h1 id="hero-heading" className="mt-6 text-balance text-display text-text-primary">
            {site.siteName}
          </h1>
          <p className="mt-3 text-h3 text-text-secondary">{site.designation}</p>
          {site.intro.text ? (
            <p
              className="mt-6 max-w-[56ch] text-body-lg text-text-secondary"
              data-placeholder={site.intro.placeholder ? "true" : undefined}
            >
              {site.intro.text}
            </p>
          ) : null}

          <Reveal delay={0.06} className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-3">
            <ButtonLink href="/projects" size="lg">
              View Projects
              <ArrowRightIcon className="size-[1.1em]" />
            </ButtonLink>
            {resume ? (
              <a
                href={resume.href}
                download={resume.downloadName}
                className={buttonClasses({ variant: "secondary", size: "lg" })}
              >
                <DownloadIcon className="size-[1.1em]" />
                {resume.label}
              </a>
            ) : null}
            <ButtonLink href="/contact" variant="link" size="lg">
              Contact me
            </ButtonLink>
          </Reveal>
        </div>

        <div className="lg:col-span-5">
          <AvatarSlot
            src={site.avatar.src}
            alt={site.avatar.alt}
            decorative={site.avatar.decorative}
            monogram={monogram(site.siteName)}
          />
        </div>
      </Container>
    </section>
  );
}
