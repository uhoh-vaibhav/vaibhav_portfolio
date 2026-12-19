# Runbook

Status: Phases 0, 1, 2, 3 and 4 complete. Sections marked **(Phase N)** are completed when that phase ships.

## Local development

```bash
nvm use            # Node 22 (see .nvmrc); Node >= 20.9 works
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
npm run check      # lint + types + tests + production build
```

`/dev/design-system` is a development-only reference page. It returns 404 in production.

## Environment variables

| Variable                         | Scope  | Notes                                                                                                                                   |
| -------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`           | Public | Canonical URL. **Required for production builds** unless Vercel's own URL variables are available. One value drives every absolute URL. |
| `NEXT_PUBLIC_ALLOW_INDEXING`     | Public | `false` (default) emits `noindex, nofollow`. Set `true` only at Gate 2.                                                                 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Phase 3                                                                                                                                 |
| `RESEND_API_KEY`                 | Server | Phase 3                                                                                                                                 |
| `CONTACT_TO_EMAIL`               | Server | Phase 3. Must equal the Resend account address while on the sandbox sender.                                                             |
| `CONTACT_FROM_EMAIL`             | Server | Phase 3. Sandbox sender now; an address on exactly your verified domain after Gate 2.                                                   |
| `TURNSTILE_SECRET_KEY`           | Server | Phase 3                                                                                                                                 |

Rules: secrets never get the `NEXT_PUBLIC_` prefix; never commit `.env*` files except
`.env.example`; if a secret may have leaked, rotate it immediately.

**Site URL fallback:** if `NEXT_PUBLIC_SITE_URL` is unset, the build falls back to Vercel's
`VERCEL_PROJECT_PRODUCTION_URL` (production) or `VERCEL_URL` (previews). This relies on Vercel's
system environment variables being exposed to builds. Verify that setting in your Vercel project,
or simply set `NEXT_PUBLIC_SITE_URL` explicitly to your free `*.vercel.app` URL.

## Deploying to Vercel (free Hobby plan)

1. Push this repository to GitHub.
2. In Vercel: **Add New Project**, import the repository. Framework preset: Next.js.
3. Set `NEXT_PUBLIC_SITE_URL` to your `https://<project>.vercel.app` URL.
4. Leave `NEXT_PUBLIC_ALLOW_INDEXING` unset (the site stays out of search results).
5. Deploy. Production deploys come from `main`; every pull request gets a preview.

Hobby is for non-commercial personal use. Reassess before you actively promote paid freelance
work (upgrade, or migrate after checking the new host's commercial terms directly).

**Rollback:** open the project's Deployments list in Vercel and promote an earlier deployment.

## Security headers

Configured in `next.config.ts` and covered by `tests/unit/security-headers.test.ts`.

- Phase 0: hardening headers are enforced. The Content Security Policy is sent as
  `Content-Security-Policy-Report-Only`, so it never breaks the site while it is tuned.
- Phase 3: Turnstile's origin added to `script-src`, `frame-src` and `connect-src`.
- Phase 4: switched to enforced `Content-Security-Policy` (`next.config.ts`).

## Monthly routine

Next.js publishes scheduled security releases. Once a month (and whenever Dependabot opens a
framework update): merge the update PR after CI passes, then confirm the production deployment.

## Phase 2 additions

- Resume files under `/resume/*` (and any `*.pdf`) send `X-Robots-Tag: noindex` and a 1-hour `Cache-Control` header (`next.config.ts`).
- `/experience` redirects to `/about#experience`.
- `npm run launch-gate` runs `scripts/check-launch-gate.ts`. In GitHub Actions, set repository variable `ENFORCE_LAUNCH_GATE=true` at Gate 1 (Phase 5) to block builds with placeholder or incomplete content.

## Phase 3: Contact, Turnstile, WAF & GitHub snapshot

### 1. Resend (email notifications)

1. Create a Resend account registered with the **same inbox address** (`CONTACT_TO_EMAIL`) you want to receive contact submissions while on the sandbox sender.
2. Create an API key (`RESEND_API_KEY`) and set it in Vercel (server-only, never `NEXT_PUBLIC_`).
3. Set `CONTACT_TO_EMAIL` to your Resend account email and `CONTACT_FROM_EMAIL` to the sandbox sender (e.g. `Portfolio <onboarding@resend.dev>`).
4. During Gate 2 (custom domain), verify your domain in Resend (SPF, DKIM, and recommended DMARC) and switch `CONTACT_FROM_EMAIL` to an address on that exact domain.

### 2. Cloudflare Turnstile

1. Create a Turnstile widget in Cloudflare (managed mode) and list your production domain (plus `*.vercel.app` preview/staging and `localhost` for testing, or separate dev keys).
2. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (public) and `TURNSTILE_SECRET_KEY` (server-only) in Vercel and `.env.local`.

### 3. Vercel WAF rate-limit rule

Configure one WAF custom rule in the Vercel Dashboard for the project:

- **Condition:** Request path equals `/api/contact` AND method equals `POST`.
- **Action:** Rate Limit (fixed window).
- **Recommended starting limits:** `5` requests per `600` seconds (10 minutes) per IP address; action `429` Too Many Requests.
- Note: Hobby plan counters are per region, so Turnstile and the honeypot/fill-time check remain the primary defenses.

### 4. GitHub snapshot workflow (`GH_STATS_TOKEN`)

1. Create a fine-grained read-only GitHub Personal Access Token for your account (read access to public profile and public repositories).
2. In your GitHub repository settings (**Settings → Secrets and variables → Actions**):
   - Add secret `GH_STATS_TOKEN` (never add this to Vercel).
   - Add variable `GITHUB_USERNAME` (for example `uhoh-vaibhav`).
3. Run the **Refresh GitHub snapshot** workflow manually via `workflow_dispatch` (or wait for the daily schedule). It writes and commits `src/data/generated/github.snapshot.json` only when validation succeeds; failures leave the last known good snapshot untouched.

### 5. Click-to-reveal phone number

The phone number stays out of HTML, RSC payloads, metadata and structured data (`src/content/site.ts` never holds it). To enable the click-to-reveal button in Phase 5, encode the phone string using `encodePhoneCodes` (`src/lib/phone-codec.ts`) and set `ENCODED_PHONE_CODES` in `src/components/contact/encoded-phone.ts`.

## Phase 4: Quality hardening, audits & secret rotation

### 1. Automated audit commands

Run these after `npm run build` (`NEXT_PUBLIC_SITE_URL` set):

- `npm run check-privacy` — scans `.next/server/app` (HTML, RSC payloads, metadata, sitemap, robots) and client chunks to verify no phone number or `tel:` link leaked into build output.
- `npm run check-forbidden` — scans `src/`, `public/`, and `docs/` against the `FORBIDDEN_TERMS` CI secret (confidential / EX-1 terms). Add `FORBIDDEN_TERMS` as a GitHub Actions secret before Phase 5.
- `npm run check-links` — checks internal timeline/page routes, external `https://`/`mailto:` URL formats, and referenced local assets under `public/`.
- `npm run test:e2e` — runs Playwright end-to-end tests + `@axe-core/playwright` WCAG 2.2 AA accessibility checks against the production server.
- `npm run lhci` — runs Lighthouse CI assertions (`LCP < 2.5s`, `CLS < 0.1`, `TBT < 200ms`, category scores >= 0.90/0.95). Build with `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3100` and `NEXT_PUBLIC_ALLOW_INDEXING=true` for full SEO/canonical verification.

### 2. Rotating contact and GitHub keys

If a key is ever rotated or suspected exposed:

1. **Resend (`RESEND_API_KEY`):** Create a replacement key in Resend, update `RESEND_API_KEY` in Vercel environment variables, redeploy, and revoke the old key.
2. **Turnstile (`TURNSTILE_SECRET_KEY`):** Rotate the widget secret in Cloudflare Turnstile, update `TURNSTILE_SECRET_KEY` in Vercel, and redeploy.
3. **GitHub snapshot (`GH_STATS_TOKEN`):** Generate a new read-only fine-grained PAT, update the `GH_STATS_TOKEN` GitHub Actions secret, run the **Refresh GitHub snapshot** workflow manually, and revoke the old token.

## Gate 2: before sharing the site (custom domain)

You make all purchases yourself. Nothing is bought or configured automatically.

1. Review domain options and costs, then buy a domain.
2. Configure DNS and HTTPS.
3. Attach the domain to the Vercel project and set it as production.
4. Set `NEXT_PUBLIC_SITE_URL` to the new domain and `NEXT_PUBLIC_ALLOW_INDEXING=true`.
5. Verify the domain in Resend (SPF, DKIM, DMARC) and set `CONTACT_FROM_EMAIL` to an address on
   exactly that domain.
6. Send real test messages from the production site; check the spam folder.
7. Verify resume download and every external link on the production domain.
8. Final confidentiality and consistency read-through.
