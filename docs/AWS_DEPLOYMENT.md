# AWS deployment, staging and launch

## Current hosting (audited)

The live site runs on **Webflow** (HTML from Webflow, assets on `cdn.prod.website-files.com`), with nominations on an external form at `forms.canadiansme.ca`. Webflow pages can't be exported to AWS with working forms, so the site was rebuilt as static pages + a small serverless forms API. The nomination form system is reused as-is.

## Architecture

```
Browser ──HTTPS──▶ CloudFront (TLS, HTTP/3, security headers, redirects function)
                     ├── /*      ──OAC──▶ S3 site bucket (private, versioned)
                     └── /api/*  ───────▶ API Gateway HTTP API (throttled)
                                             └─▶ Lambda "forms" ──▶ DynamoDB (submissions, PITR)
                                                                └─▶ SES (notification email)
CloudWatch Logs + Alarms ──▶ SNS ──▶ alarm email
```

| Service | Why |
|---|---|
| **S3** | Stores the built site. Private; only CloudFront can read it (Origin Access Control). Versioning = instant rollback of any file. |
| **CloudFront** | Global CDN, HTTPS, compression, caching, security headers (HSTS, CSP, frame-deny), 301 redirects and clean URLs via a CloudFront Function, custom 404. Serves `/api/*` from the same domain, so no CORS. |
| **ACM** | Free, auto-renewing TLS certificate (must be in us-east-1 for CloudFront). |
| **Route 53** (recommended) | DNS for the domain, alias records to CloudFront, health of cutover. |
| **API Gateway (HTTP API)** | Public endpoint for form posts, with rate limiting (5 req/s, burst 20). |
| **Lambda (Node 20, arm64)** | Validates input server-side, rejects bots (honeypot), stores submission, sends notification. Reserved concurrency 10 caps abuse cost. |
| **DynamoDB** | Durable, encrypted store for contact/sponsorship/newsletter submissions, with point-in-time recovery (35-day backups). Deletion protection in production. |
| **SES** | Sends notification emails to the team with Reply-To set to the submitter. |
| **CloudWatch / SNS** | Logs (90-day retention), alarms on Lambda errors, failed emails and failed saves. |
| **Secrets Manager** | Only if a third-party API key is added later (e.g. newsletter platform). None needed today. |

Region: **ca-central-1 (Montréal)** so personal data stays in Canada.

## One-time setup

1. Install AWS CLI v2, AWS SAM CLI, Node 20. `aws configure sso` and log in.
2. **SES** (ca-central-1): create a domain identity for the sender domain, add the DKIM/SPF/DMARC records, request production access. In the sandbox SES can only send to verified addresses — fine for staging if recipients are verified.
3. Fill in `infra/samconfig.toml` (`REPLACE_ME` values).
4. **Certificate** (production only): in ACM **us-east-1**, request a cert for `sheandsuccessawards.ca` and `www.sheandsuccessawards.ca`, validate via DNS. Put the ARN in samconfig.

## Staging

```bash
scripts/deploy.sh staging
```

Creates stack `ss-awards-staging` and prints `https://dxxxx.cloudfront.net`. Staging sends `X-Robots-Tag: noindex` and a `Disallow: /` robots.txt so it never appears in search. Confirm the SNS subscription email.

**Staging checklist**
- [ ] Every page loads at its clean URL (`/about`, `/categories#women-in-tech`, …) and `/nope` shows the 404 page.
- [ ] Header/footer links, mobile menu, Escape closes menu, skip link, keyboard focus visible.
- [ ] Sponsorship deck downloads from `/assets/docs/…pdf`.
- [ ] Contact, sponsorship and newsletter forms: empty submit shows field errors; valid submit shows success, item appears in DynamoDB, email arrives with correct Reply-To.
- [ ] Switch `nominationStatus` to `open` → buttons and Nominate page change; switch back.
- [ ] Lighthouse/axe pass (target WCAG 2.2 AA); test on a phone, tablet, laptop.
- [ ] Owner signs off on every item in `CONTENT_REVIEW.md`.

## Production launch (only after owner approval)

1. `scripts/deploy.sh production` — creates `ss-awards-production` with the custom domains attached. The old Webflow site keeps serving the domain until DNS changes.
2. Smoke-test production on its `*.cloudfront.net` domain (forms: send one test of each).
3. Lower the TTL of the existing DNS records to 300s a day ahead.
4. **Cutover (owner approves):** point `sheandsuccessawards.ca` (A/AAAA alias) and `www` (CNAME/alias) to the CloudFront domain. If DNS moves to Route 53, re-create any MX/TXT records first so email isn't interrupted.
5. Verify HTTPS on both hosts, `www` → apex redirect, forms, then submit `/sitemap.xml` in Google Search Console.
6. Keep the Webflow site published (unlinked) for at least 30 days for rollback and for any external links to Webflow-hosted files.

## Rollback

- **Content/code:** check out the previous git tag and run `scripts/deploy.sh <env>` again (pages cache for 5 minutes and the CDN is invalidated). Single files can also be restored from S3 object versions.
- **Infrastructure:** `sam deploy` uses change sets; failed updates roll back automatically. Data resources (S3, DynamoDB) have `DeletionPolicy: Retain`.
- **Full cutover rollback:** point DNS back to Webflow (records noted in step 3).

## Backups

- DynamoDB point-in-time recovery (restore to any second in the last 35 days). Optionally add AWS Backup for longer retention.
- S3 versioning (90 days of previous versions). The git repo is the source of truth for the site.

## Monitoring

Alarms email `AlarmEmail` when: the forms Lambda errors, a submission fails to save, or a notification email fails. CloudFront access logs go to the logs bucket (kept 365 days); API access logs and Lambda logs in CloudWatch (90 days).

## Known technical notes

- Pages render in the browser from `.dc.html` source via `support.js`. Google renders JavaScript and each page has its own `<title>`, description and canonical, but social previews (Facebook/LinkedIn) read only raw HTML. If share previews matter, add a pre-render step (headless browser snapshot of each route into `dist/pages`) before launch.
- The CSP allows `'unsafe-inline' 'unsafe-eval'` because the page runtime compiles templates in the browser. Tighten after adding pre-rendering.
- Web fonts load from Google Fonts. To avoid the third-party request, self-host the two font families in `assets/fonts/` and update the `<link>` in each page.
