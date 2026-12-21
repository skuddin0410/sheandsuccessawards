# She & Success Business Awards — website + CMS monorepo

Everything behind **sheandsuccessawards.ca**, built the same way as the SME Awards, CanadianSME and European SME sites:

| Folder | What it is | Will run at |
| --- | --- | --- |
| `apps/web` | Public website, Next.js 15. Looks exactly like the previous static site (same CSS, same addresses), filled with CMS data | `sheandsuccessawards.ca` |
| `apps/cms` | CMS dashboard + API, Payload 3 on Next.js 15, login required | `cms.sheandsuccessawards.ca` |
| `packages/shared` | The data contract (`site.ts`) and URL list (`paths.ts`) both apps use | — |

Both apps use **one Supabase project**: Postgres for content, users and form messages; Supabase Storage (bucket `media`)
for pictures and the sponsorship PDF. Only the CMS talks to the database; the website reads published content from the CMS API.

```
Editors ──log in──▶ cms.sheandsuccessawards.ca (Amplify) ──▶ Supabase Postgres + Storage
                            ▲  /api/site/*  (content shaped for each page)   ▲ /api/site/forms/* (messages → Inbox)
Visitors ──visit──▶ sheandsuccessawards.ca (Amplify) ── pages refresh from the CMS within about a minute
```

## Run it locally

Needs Node 22.12+ (24 recommended, `.nvmrc`) and pnpm 10 (`corepack enable`), plus any empty Postgres.

```bash
pnpm install
cp apps/cms/.env.example apps/cms/.env     # DATABASE_URL, PAYLOAD_SECRET (openssl rand -hex 32)
cp apps/web/.env.example apps/web/.env     # CMS_URL=http://localhost:3000
pnpm migrate                               # creates the tables (src/migrations)
pnpm seed                                  # loads all current content and pictures (apps/cms/seed-files)
pnpm dev                                   # CMS http://localhost:3000/admin · website http://localhost:3001
```

- The first account created at `/admin` becomes the Admin.
- `pnpm seed` only fills what is empty, so it is safe to run again. `pnpm seed --reset` replaces everything (local/staging only).
- Every Amplify build of the CMS runs `migrate`, then `seed --if-empty` (fills a brand-new database once, never touches saved content).

| Command (repo root) | Does |
| --- | --- |
| `pnpm dev` / `pnpm dev:cms` / `pnpm dev:web` | Run both apps / one app |
| `pnpm build` | Build everything (Turborepo) |
| `pnpm typecheck` / `pnpm test` | Type-check / unit tests |
| `pnpm migrate` | Apply CMS database migrations |
| `pnpm generate` | Regenerate CMS types and the admin import map (after changing fields) |

After changing a collection or global: `pnpm --filter @ssa/cms migrate:create <name>`, then `pnpm migrate` and `pnpm generate`.
The database is never changed automatically (`push: false`).

## Pages and where they are edited

Same addresses as before, so links and Google's index keep working (old variants like `/faqs`, `/contact-us`, `/about.dc.html` redirect).

| Address | Page | Edited in the CMS |
| --- | --- | --- |
| `/` | Homepage | Website pages › Homepage (+ Award categories ticked "Show on the homepage", FAQs ticked Homepage) |
| `/about` | About | Website pages › About (+ Awards › Team) |
| `/categories` | Categories | Website pages › Categories + Awards › Award categories (+ FAQs) |
| `/sponsors-partners` | Sponsorship + inquiry form | Website pages › Sponsorship + Awards › Sponsorship packages |
| `/judging-panel` | Judging panel | Website pages › Judging panel (choose the year) + Awards › Judges |
| `/faq` | FAQ | Website pages › FAQ + FAQs |
| `/contact` | Contact + form | Website pages › Contact |
| `/nominate-now` | Nominate | Website pages › Nominate + Settings › Site settings › Nominations |
| `/privacy`, `/terms-of-service` | Legal | Website pages › Legal pages |
| every page | Header menu, footer, logo, socials | Settings › Menus, Settings › Site settings |
| `/sponsorship-deck` | Always sends visitors to the current deck PDF | Settings › Site settings › Brand & contact › Sponsorship deck |

**Nominations:** Settings › Site settings › Nominations › status = Open / Opening soon / Closed. Every Nominate button, the header
button, the category cards and the Nominate page follow it. When Open, the Nominate page links to the nomination form URL set there.
The key dates (timeline) are edited there too.

**Inbox:** the Contact form, the sponsorship inquiry form and the footer newsletter box save into **Inbox › Messages** in the CMS
(spam-protected with a hidden field and a per-address limit). Each message has a status (New / In progress / Done / Spam) and team notes.

## Supabase project (created 19 Dec 2026)

- Project **She & Success Awards**, ref `hnspmjkodhlefntvsvrw`, region ca-central-1 (Canada), URL https://hnspmjkodhlefntvsvrw.supabase.co
- Database: all 52 CMS tables, foreign keys and indexes created (checked identical to what the CMS expects); migration
  `20261218_192925_initial` is recorded as applied, so `pnpm migrate` will not run it again. Row-level security on every table, no policies.
- Storage: public bucket `media` (JPEG/PNG/WebP/GIF/AVIF and PDF, 20 MB per file).
- Still to do in the Supabase dashboard: copy the **Session pooler** connection string (Connect, with the database password) and
  create an **S3 access key** (Storage › S3 Configuration). Then `pnpm seed` once loads content and pictures, and the first admin is created at /admin.

## Deploy (AWS Amplify, like the other sites)

Two Amplify apps from this one repository (`amplify.yml`): `ssa-web` (app root `apps/web`) and `ssa-cms` (app root `apps/cms`).
Every credential and environment variable, with where to get it: `docs/DEPLOY_CREDENTIALS.md`.

- CMS variables: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `NEXT_PUBLIC_SITE_URL`, `WEBSITE_URL`, `CORS_ORIGINS`,
  `SUPABASE_URL`, `S3_BUCKET=media`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
- Website variables: `CMS_URL`, `SITE_URL`, `SUPABASE_URL`, `SITE_NOINDEX` (`true` until launch), optional `GA_ID`.
- Supabase bucket `media`: public, allow `image/*` and `application/pdf`, 20 MB per file.
- The first migration turns on row-level security (no policies) on every table, so Supabase's public API cannot read CMS data.

The previous static build (Webflow migration, `*.dc.html` pages, AWS SAM forms) is in the git history on `main` before this change.
