# She & Success Business Awards — website

Migrated and redesigned replacement for https://sheandsuccessawards.ca/ (previously hosted on Webflow), built to run on AWS.

## What's here

| Path | Purpose |
|---|---|
| `index.dc.html` … `terms-of-service.dc.html`, `404.dc.html` | One file per page (route = file name). Open any file directly in a browser to preview. |
| `SiteHeader.dc.html`, `SiteFooter.dc.html` | Shared navigation, footer, newsletter signup, cookie settings dialog. |
| `site-config.js` | Public runtime settings: nomination status, forms API base, nomination form URL. **No secrets.** |
| `support.js` | Page runtime (renders the `.dc.html` files). |
| `vendor/` | React, ReactDOM and Babel builds that `support.js` loads, so no page needs a third-party script host. |
| `assets/` | All migrated logo, photo and PDF files (71 files). |
| `infra/` | AWS SAM template, Lambda forms handler, environment config. |
| `scripts/build.mjs`, `scripts/deploy.sh` | Build to `dist/` and deploy to staging/production. |
| `docs/` | Migration inventory, redirect map, content review list, credentials list, AWS deployment & launch guide. |

## Look and feel

The design matches the original sheandsuccessawards.ca (Webflow/Relume): Lora body text, Cormorant Garamond headings, black header and footer, gold (#C1911A) and cream (#F0E7CC) buttons, beige/grey section backgrounds. Shared styles live in `assets/css/site.css`; fonts are self-hosted in `assets/fonts/`. Corrected wording from the content review is kept.

`scripts/fetch-assets.txt` lists images still to be copied from the old Webflow CDN; the Pages workflow downloads any that are missing and commits them.

## Everyday changes

- **Open/close nominations:** set `nominationStatus` in `site-config.js` to `'upcoming'`, `'open'` or `'closed'`, and update `nominationFormUrl` for the new cycle. Every button, the header pill, the Categories notice and the Nominate page update automatically. Then deploy.
- **Copy and images:** edit the page file. Images live in `assets/img/` and `assets/judges/`.
- **Forms:** handled by `infra/lambda/forms/index.mjs` (contact, sponsorship, newsletter). Submissions are stored in DynamoDB and emailed via SES.

## Preview locally

Serve the folder with any static server (`npx serve .`) and open `/index.dc.html`. Forms deliberately show "form service is not connected" locally — they never fake success.

## Deploy

See `docs/AWS_DEPLOYMENT.md`. Short version: `scripts/deploy.sh staging`, review, then `scripts/deploy.sh production` and switch DNS only after owner approval.
