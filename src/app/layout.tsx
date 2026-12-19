import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { SiteBackground } from "@/components/layout/site-background";
import { SkipLink } from "@/components/layout/skip-link";
import { MotionProvider } from "@/components/motion/motion-provider";
import { getSocialLinks, isResearchAvailable, site } from "@/content";
import { isIndexingAllowed } from "@/lib/env";
import { buildNav } from "@/lib/nav";
import { getResumeInfo } from "@/lib/resume";
import { resolveSiteUrl } from "@/lib/site-url";
import "@/styles/globals.css";

const siteUrl = resolveSiteUrl();
const indexable = isIndexingAllowed();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: `${site.siteName} | ${site.designation}`,
    template: `%s | ${site.siteName}`,
  },
  description: `Portfolio of ${site.siteName}, a backend-focused full-stack developer.`,
  applicationName: site.siteName,
  // Not indexed until you deliberately enable it at Gate 2 (NEXT_PUBLIC_ALLOW_INDEXING=true).
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  // Mirrors the `bg` token for the browser UI. The only HEX outside tokens.css.
  themeColor: "#07090b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const nav = buildNav({ researchAvailable: isResearchAvailable() });
  const resume = getResumeInfo(site.resume);
  const headerSocials = getSocialLinks("header");
  const footerSocials = getSocialLinks("footer");

  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="relative isolate flex min-h-dvh flex-col font-sans">
        <SiteBackground />
        <noscript>
          {/* Without JavaScript, scroll reveals must not leave content invisible. */}
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        <div id="top" />
        <SkipLink />
        <MotionProvider>
          <Navbar siteName={site.siteName} nav={nav} socials={headerSocials} resume={resume} />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer
            siteName={site.siteName}
            designation={site.designation}
            availabilityText={site.availabilityText}
            email={site.publicEmail}
            nav={[...nav.links, nav.contact]}
            socials={footerSocials}
          />
        </MotionProvider>
      </body>
    </html>
  );
}
