# Vaibhav Sahu: Portfolio

Personal developer portfolio. Next.js (App Router), React, TypeScript (strict), Tailwind CSS,
Motion, Geist Sans + Geist Mono. Dark-only (Midnight Minimalism + Neo-Tech, emerald accent).

**Status: Phases 0, 1, 2, 3 and 4 (foundations, shell, core pages, integrations, quality hardening) are complete.**
Only Phase 5 (verified content ingestion and Gate 1 checks) remains before pre-outreach Gate 2.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev           # http://localhost:3000
npm run check         # lint + typecheck + tests + production build
```

Requires Node 20.9+ (`.nvmrc` pins 22).

| Script                            | What it does                                             |
| --------------------------------- | -------------------------------------------------------- |
| `npm run dev` / `build` / `start` | Next.js development, production build, production server |
| `npm run lint`                    | ESLint (Next.js core-web-vitals + TypeScript rules)      |
| `npm run typecheck`               | `tsc --noEmit` with strict settings                      |
| `npm test`                        | Vitest (unit and component tests)                        |
| `npm run test:e2e`                | Playwright E2E + axe accessibility tests                 |
| `npm run format` / `format:check` | Prettier                                                 |
| `npm run fetch-github`            | Refreshes `src/data/generated/github.snapshot.json`      |
| `npm run launch-gate`             | Checks Gate 1 content readiness (Phase 5 launch check)   |
| `npm run check-privacy`           | Verifies no phone numbers leak into built server output  |
| `npm run check-forbidden`         | Scans repo for confidential `FORBIDDEN_TERMS` secret     |
| `npm run check-links`             | Validates internal routes, URLs and public media paths   |
| `npm run lhci`                    | Runs Lighthouse CI performance and accessibility budgets |
| `npm run check`                   | Lint, typecheck, Vitest unit/integration tests and build |

## What is included

**Phase 0: foundations**

- Strict TypeScript, ESLint, Prettier, Vitest, CI (`.github/workflows/ci.yml`), Dependabot.
- Validated environment module (`src/lib/env.ts`) and single-source site URL (`src/lib/site-url.ts`).
- Baseline security headers; CSP in report-only mode (`next.config.ts`).
- Sites stay out of search results until `NEXT_PUBLIC_ALLOW_INDEXING=true`.
- Docs skeleton, runbook, checklists.

**Phase 1: design system and shell**

- Three-layer design tokens (`src/styles/tokens.css`): primitive palette, semantic tokens, component usage.
- Primitives: Button, ExternalLink, Tag, StatusBadge, InternshipBadge, Container, Section, Heading,
  Card, Divider, Callout, AvailabilityPill, icons.
- Layout: Navbar, MobileMenu (focus trap, Escape, scroll lock, focus return), Footer, SkipLink,
  Breadcrumbs, SocialLinks.
- `Reveal` motion wrapper (reduced-motion aware), `AvatarSlot` placeholder, hero background.
- Strict content schemas (`src/content/schemas.ts`) with typed loaders and a development
  placeholder system.
- Dev-only reference page at `/dev/design-system` (404 in production).

**Phase 2: core pages**

- Home sections: proof strip, featured projects, technical expertise, Jobiffi experience highlight,
  conditional research card, contact band.
- About page (`/about`) with journey timeline, `#experience` summary, skills by category,
  interests, conditional certifications/achievements and Resume actions.
- Projects index (`/projects`) with alternating 7/5 showcases and `/projects/[slug]` detail
  template with MDX support (`@next/mdx`, `Callout`, `CodeBlock`, `Figure`, `ArchitectureFigure`)
  and previous/next navigation.
- Jobiffi case study template (`/experience/[slug]`) with `ConfidentialityNotice`, `InternshipBadge`,
  and `/experience` redirect to `/about#experience`.
- Conditional `/research` page (404 while `research` is `null`).
- Route fade on soft navigations, `ResumeActions` (View + Download) with `X-Robots-Tag: noindex`,
  and Gate 1 launch-readiness script (`scripts/check-launch-gate.ts`).

**Phase 3: integrations**

- `POST /api/contact` endpoint (`src/app/api/contact/route.ts` + `src/lib/contact-handler.ts`)
  with content-type/size limits, strict origin check, Zod validation, honeypot + minimum fill time,
  Cloudflare Turnstile verification (with hostname check), plain-text Resend delivery with
  idempotency key, and outcome-only logging.
- Contact UI (`ContactForm`, `Field`, `FormStatus`, `TurnstileWidget`, `CopyEmail`, `PhoneReveal`)
  wired into `/contact`.
- Turnstile origins added to `Content-Security-Policy-Report-Only` and Vercel WAF rate-limit
  setup documented in [docs/runbook.md](docs/runbook.md).
- GitHub GraphQL snapshot generator (`scripts/fetch-github.ts`), daily/manual workflow
  (`.github/workflows/refresh-github-data.yml`), schema-validated loader, and empty-safe
  `GithubPanel` on Home.

**Phase 4: quality hardening**

- Per-route metadata with canonical URLs, `<= 155` character descriptions, generated `1200x630`
  default Open Graph/X image (`src/app/opengraph-image.tsx`), `sitemap.xml` and `robots.txt`
  (allowing resume crawl for `X-Robots-Tag: noindex`, excluding resume/API/dev/404 from sitemap).
- JSON-LD structured data (`Person` without phone/email, `BreadcrumbList`, conditional
  `ScholarlyArticle`).
- Enforced `Content-Security-Policy` in `next.config.ts`.
- Audit scripts (`check-privacy.ts`, `check-forbidden.ts`, `check-links.ts`), Playwright + axe E2E
  suite (`tests/e2e/portfolio.spec.ts`), and Lighthouse CI budgets (`lighthouserc.cjs`).

## Rules that keep the project honest

- **Only `tokens.css` contains HEX colors** (plus the `theme-color` meta). Components use semantic
  Tailwind utilities (`bg-surface-1`, `text-text-secondary`, ...).
- **Every off-site link uses `<ExternalLink>`** so secure `rel` attributes and the new-tab
  announcement can't be forgotten.
- **Absent data means absent UI.** A social profile without a URL, a resume without a PDF, or a
  Research entry that is `null` renders nothing.
- **Content is schema-validated at build time.** The experience case-study schema has no field for
  repository links or screenshots, and skills cannot carry ratings.
- **Placeholders never reach production** (`placeholder: true` entries are excluded).
- **Do not wrap the largest hero element in `<Reveal>`**: it starts at opacity 0 and would delay LCP.

## Project structure

```
scripts/               CLI checks (launch gate)
src/
  app/                 routes: layout, template, home, about, projects, experience, research, contact, not-found, error, dev/
  components/
    ui/                primitives + ResumeActions
    layout/            navbar, mobile menu, footer, skip link, breadcrumbs, social links
    mdx/               Callout, CodeBlock, Figure, ArchitectureFigure, ConfidentialityNotice
    sections/          hero, proof strip, showcases, skills, experience, research, timeline, contact band
    templates/         ProjectDetailTemplate, ExperienceCaseStudyTemplate
    avatar/            AvatarSlot
    motion/            Reveal, MotionProvider, PointerGlow, RouteFade
  content/             typed, validated content + schemas + MDX bodies
  lib/                 env, site-url, nav model, resume/public-files lookup, launch-gate, format, utils
  styles/              tokens.css, globals.css
tests/                 unit and component tests
docs/                  runbook, content guide, checklists
```

## Deploying

See [docs/runbook.md](docs/runbook.md). In short: import the repo into Vercel (free Hobby plan),
set `NEXT_PUBLIC_SITE_URL`, deploy. Hobby is non-commercial; the runbook explains when to reassess.

## Not yet built (by design)

Verified content ingestion and Gate 1 launch checks (Phase 5); analytics and backlog items
(post-launch). Avatar creation is a separate, non-blocking track.

## Verification performed

Run `npm run format:check && npm run check` (with `NEXT_PUBLIC_SITE_URL` set for production builds)
and `npm run launch-gate` (to check Gate 1 content readiness).
