# Credentials and integrations still to connect

Nothing secret is stored in this repository or in browser code. The Lambda function uses an IAM role; email addresses and domains are deployment parameters in `infra/samconfig.toml` (replace every `REPLACE_ME`).

| # | Item | Needed for | Who provides | Where it goes |
|---|---|---|---|---|
| 1 | AWS account + IAM Identity Center user/role with admin rights for deploy | Everything | Owner | `aws sso login` on the deploying machine |
| 2 | Access to the domain registrar / DNS for `sheandsuccessawards.ca` | HTTPS cert validation, cutover | Owner | Route 53 hosted zone (recommended) or existing DNS |
| 3 | ACM certificate in **us-east-1** for `sheandsuccessawards.ca` + `www.` | HTTPS on CloudFront | Created in AWS (DNS-validated) | `AcmCertificateArn` (production) |
| 4 | SES: verified domain identity (DKIM CNAMEs + SPF/DMARC) for the sender domain, and **production access** request (exit sandbox) | Form notification emails | Owner approves DNS records; request in SES console (ca-central-1) | `FromAddress` |
| 5 | Notification recipients (contact, sponsorship, newsletter) | Who receives form emails | Owner | `NotifyContact`, `NotifySponsorship`, `NotifyNewsletter` |
| 6 | Alarm email | Ops alerts | Owner | `AlarmEmail` (confirm the SNS subscription email) |
| 7 | Nomination form URL for the next cycle | "Nominate now" when status = open | CanadianSME forms admin | `site-config.js` → `nominationFormUrl` |
| 8 | Email marketing platform (e.g. Mailchimp, Brevo, SES + list) | Sending newsletters to subscribers | Owner decision | Today signups are stored in DynamoDB and emailed to `NotifyNewsletter`. To sync to a platform, add its API key to **AWS Secrets Manager** and extend the Lambda — never in `site-config.js`. |
| 9 | Media kit PDF | Hosting the media kit locally | Owner (DocSend export) | `assets/docs/` + update links |
| 10 | Analytics choice (optional) | Usage stats | Owner | Load only after `ss_cookie_prefs.analytics === true` (event `ss:cookie-prefs` is dispatched on save) |
| 11 | Optional spam protection key (e.g. Cloudflare Turnstile / reCAPTCHA) | If spam gets through honeypot + throttling | Owner | Site key in `site-config.js`; secret in Secrets Manager |
| 12 | Git repository (GitHub/CodeCommit) | Versioned releases and rollback | Owner | — |

## What works without any of the above

Navigation, all pages, downloads (sponsorship deck), category jump links, nomination status states, cookie preferences, client-side validation. Forms show an honest "form service is not connected" error until the API is deployed — they never pretend to succeed.

## Where submissions go

DynamoDB table `SubmissionsTableName` (stack output), encrypted, point-in-time recovery on, never public. View with the AWS console (DynamoDB → Explore items) or `aws dynamodb scan`. Nomination personal data is **not** collected by this site; it remains in the external nomination form system.
