# Content guide

All content lives in typed files under `src/content`. There is no admin panel by design. Every
file is validated when the site builds, so a mistake fails the build with a clear message instead
of shipping a broken page. Run `npm run dev` to preview and `npm run check` before pushing.

## Site basics: `src/content/site.ts`

Name, designation, availability text, public email, intro copy, resume path, avatar.
Set `intro.placeholder` to `false` once the final copy is in. Never store a phone number here.

## About, timeline, certifications & achievements: `src/content/about.ts`

- Update `summary` and set `summaryPlaceholder: false`.
- Keep verified timeline entries (`placeholder: false`). The IEEE publication entry is injected
  automatically once `src/content/research.ts` is populated.
- Add verified entries to `certifications` and `achievements` arrays; empty arrays render nothing.

## Social profiles: `src/content/socials.ts`

A profile appears only when it has a `url`. To switch on Instagram or X, add an `https://` URL.
To remove one, delete the `url` line. Email uses a `mailto:` link.

## Skills: `src/content/skills.ts`

Categories with technology labels only. There are no ratings or percentages, and the schema
rejects them. Groups with no items are not shown.

## Projects: `src/content/projects/`

1. Read `docs/project-readiness-checklist.md`.
2. Add an entry (copy a placeholder, then set `placeholder: false`), plus optional MDX narrative
   registered in `src/content/projects/mdx.ts`.
3. Set `published: true` and `readinessConfirmed: true` only when every checklist item is true.
   Published entries require a public GitHub link and at least one real contribution.
   Placeholder entries are visible in development and never included in production.

## Experience case studies: `src/content/experience/`

For the Jobiffi write-up: read `docs/confidentiality-checklist.md` first. The schema has no
fields for repository links, screenshots or live demos, and rejects unknown fields on purpose.
Describe your own contribution ("I contributed to...", never "I built Jobiffi").

## Research: `src/content/research.ts`

Leave `null` until you have the exact details from IEEE Xplore (title, Xplore URL; DOI optional).
While it is `null`, the Research route, navigation item, Home card, sitemap entry and
`ScholarlyArticle` structured data do not exist. Copy details exactly; never reconstruct them.

## Resume

Put the PDF at `public/resume/Vaibhav-Sahu-Resume.pdf` (or change the path in `site.ts`). Resume
buttons appear automatically when the file exists, and the PDF is served with `X-Robots-Tag: noindex`.
Replacing the resume = replacing the file.

## Refreshing GitHub data manually

Run `npm run fetch-github` locally (with `GH_STATS_TOKEN` set) or trigger the **Refresh GitHub
snapshot** workflow manually via GitHub Actions (`workflow_dispatch`). Only valid, schema-checked
snapshots overwrite `src/data/generated/github.snapshot.json`.

## Avatar

Separate track, never a blocker. When the asset exists, put it in `public/avatar/` and set
`avatar.src` and `avatar.alt` (or `decorative`) in `site.ts`.

## Rotating keys and moving to a custom domain

See [docs/runbook.md](runbook.md) for step-by-step instructions on rotating Resend, Turnstile,
and `GH_STATS_TOKEN` keys, configuring `FORBIDDEN_TERMS`, and completing the Gate 2 custom domain
switch.
