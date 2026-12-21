# Deploy credentials and environment variables

Every secret lives in **AWS Amplify → (app) → Hosting → Environment variables**. Nothing secret is committed to this
repository, and none of these values belong in GitHub secrets: Amplify builds and runs both apps. `amplify.yml` copies
only the names listed below into each app's server runtime.

Supabase project: **She & Success Awards** (`hnspmjkodhlefntvsvrw`, ca-central-1). Its tables, row-level security and the
public `media` bucket are already set up.

## What the owner has to supply

| # | Item | Where to get it | Goes into |
|---|---|---|---|
| 1 | Database password | Supabase → Project Settings → Database (reset it there if unknown) | `DATABASE_URL` (ssa-cms) |
| 2 | Session pooler connection string | Supabase → **Connect** → Session pooler; paste the password into it | `DATABASE_URL` (ssa-cms) |
| 3 | Storage S3 access key + secret | Supabase → Storage → S3 Configuration → Access keys → New access key | `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` (ssa-cms) |
| 4 | Payload signing secret | Generate once: `openssl rand -hex 32`. Never reuse another site's. | `PAYLOAD_SECRET` (ssa-cms) |
| 5 | Two Amplify apps on this repo | Amplify → New app → GitHub → this repo, monorepo, app roots `apps/cms` and `apps/web` | — |
| 6 | DNS for `sheandsuccessawards.ca` | Registrar / Route 53 | Amplify → Custom domains (`cms.` on ssa-cms, apex + `www` on ssa-web) |
| 7 | Google Analytics 4 ID (optional) | GA admin → Data streams | `GA_ID` (ssa-web) |
| 8 | Search Console token (optional) | Search Console → HTML tag method | `GOOGLE_SITE_VERIFICATION` (ssa-web) |

## ssa-cms (app root `apps/cms`)

| Variable | Value | Secret |
|---|---|---|
| `AMPLIFY_MONOREPO_APP_ROOT` | `apps/cms` (Amplify sets this when you pick the app root) | no |
| `DATABASE_URL` | Session pooler string from item 2, ending `?sslmode=require` | **yes** |
| `DATABASE_POOL_MAX` | `3` | no |
| `DATABASE_CA_CERT` | Optional: Supabase CA certificate (Database settings → SSL), `\n` for line breaks | no |
| `PAYLOAD_SECRET` | Item 4 | **yes** |
| `NEXT_PUBLIC_SERVER_URL` | Until DNS: the ssa-cms Amplify URL (`https://main.<id>.amplifyapp.com`). After: `https://cms.sheandsuccessawards.ca` | no |
| `NEXT_PUBLIC_SITE_URL` | `https://sheandsuccessawards.ca` | no |
| `WEBSITE_URL` | Until DNS: the ssa-web Amplify URL. After: `https://sheandsuccessawards.ca` | no |
| `CORS_ORIGINS` | The ssa-web Amplify URL and `https://sheandsuccessawards.ca,https://www.sheandsuccessawards.ca`, comma-separated | no |
| `SUPABASE_URL` | `https://hnspmjkodhlefntvsvrw.supabase.co` | no |
| `S3_BUCKET` | `media` | no |
| `S3_ENDPOINT` | `https://hnspmjkodhlefntvsvrw.storage.supabase.co/storage/v1/s3` | no |
| `S3_REGION` | `ca-central-1` | no |
| `S3_ACCESS_KEY_ID` | Item 3 | **yes** |
| `S3_SECRET_ACCESS_KEY` | Item 3 | **yes** |

The first ssa-cms build runs migrations, then `pnpm seed --if-empty`, which loads all current content and pictures
into the empty database. Leave `SEED_ON_DEPLOY` unset. Then open `/admin` on the CMS and create the first admin user.

## ssa-web (app root `apps/web`)

| Variable | Value |
|---|---|
| `AMPLIFY_MONOREPO_APP_ROOT` | `apps/web` |
| `CMS_URL` | Same as the CMS's `NEXT_PUBLIC_SERVER_URL` |
| `SITE_URL` | Until launch: the ssa-web Amplify URL. At launch: `https://sheandsuccessawards.ca` |
| `SUPABASE_URL` | `https://hnspmjkodhlefntvsvrw.supabase.co` |
| `SITE_NOINDEX` | `true` until launch, then `false` |
| `GA_ID` | Optional |
| `GOOGLE_SITE_VERIFICATION` | Optional |

Deploy ssa-cms first: the website reads its content from the CMS at build time.

## Rotating a secret

Change the value in Amplify and redeploy the app. For the database password or S3 key, create the new one in Supabase
first, update Amplify, redeploy, then revoke the old one.
