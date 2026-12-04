# URL redirect map

All 10 existing URLs are preserved exactly, so **no existing route changes**. The redirects below are implemented in the CloudFront Function in `infra/template.yaml` (`RoutingFunction`) as a safety net. All are HTTP 301.

| From | To | Reason |
|---|---|---|
| `https://www.sheandsuccessawards.ca/*` | `https://sheandsuccessawards.ca/*` | Single canonical host (production only, via `CanonicalHost`). |
| Any path ending in `/` (e.g. `/about/`) | Same path without `/` | Avoid duplicate URLs. |
| `/<page>.dc.html` | `/<page>` | Source file names never appear as public URLs. |
| `/index.html`, `/home` | `/` | Common variants. |
| `/apply-now`, `/apply` | `/categories` | Old nav label "Apply Now" pointed to /categories. |
| `/sponsorship`, `/sponsors` | `/sponsors-partners` | Old nav label "Sponsorship". |
| `/faqs` | `/faq` | Old nav label "FAQs". |
| `/contact-us` | `/contact` | Old nav label "Contact Us". |
| `/privacy-policy` | `/privacy` | Common variant. |
| `/terms` | `/terms-of-service` | Common variant. |
| `/nominate` | `/nominate-now` | Common variant. |
| `/judges` | `/judging-panel` | Common variant. |

Old Webflow asset URLs (`cdn.prod.website-files.com/…`) are not on this domain and cannot be redirected by us; they keep working only as long as the Webflow project exists. If the sponsorship-deck PDF link was shared externally, keep the Webflow site (or at least that file) live for a transition period.

To add a redirect: edit the `REDIRECTS` object in `infra/template.yaml` and redeploy.
