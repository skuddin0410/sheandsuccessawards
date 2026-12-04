# Migration inventory

Source audited: https://sheandsuccessawards.ca/ on 2026-12-03. Platform: Webflow (assets on `cdn.prod.website-files.com`). All 10 reachable pages were read in full; all images and the sponsorship PDF were downloaded into `assets/`. Nothing in the new site loads from the Webflow CDN.

## Pages → new location

| Old URL | New URL | New file | Title / description | Notes |
|---|---|---|---|---|
| `/` | `/` (unchanged) | `index.dc.html` | Kept | All sections migrated: hero, "The moment" stats, Powered by (3 Issuu issues), Origin, 3-step process, Impact, Pillars, Timeline, Categories preview, Steps, CTA, 8 FAQs. Timeline shown as past 2026 cycle. |
| `/about` | `/about` | `about.html` (static HTML, `css/about.css`) | Kept | Hero, team (3), mission/process/celebration, magazine, why now, principles, numbers, 4 benefits, CTA. |
| `/categories` | `/categories` | `categories.dc.html` | Kept | All 10 categories with full descriptions + jump links (`#business-woman-of-the-year` etc.), CTA, FAQs. |
| `/sponsors-partners` | `/sponsors-partners` | `sponsors-partners.dc.html` | Kept | Hero, 3 benefits, 5 packages with all features, "Download deck" (was a dead `#` link — now downloads the PDF), **new sponsorship inquiry form**. Packages labelled as 2026 reference pricing. |
| `/judging-panel` | `/judging-panel` | `judging-panel.dc.html` | Old title was just "Judging Panel" with no description → improved | Hero, standards (3), all 24 judges with full bios, "Join our panel". |
| `/faq` | `/faq` | `faq.dc.html` | Kept | 10 FAQs, CTA ("Subscribe" → sheandsuccess.ca/subscription). |
| `/contact` | `/contact` | `contact.dc.html` | Kept | 3 contact groups, email/phone/address, contact form (same fields and 6 interest options), CTA. |
| `/nominate-now` | `/nominate-now` | `nominate-now.dc.html` | "…Awards 2026 / Nominations are open" → neutral, status-driven | Hero, who can be nominated, how it works, 10 FAQs (source listed each twice — de-duplicated), CTA. Links to the external form when status = open. |
| `/privacy` | `/privacy` | `privacy.dc.html` | Kept | Full policy + 10 privacy FAQs. Adds a "cookie settings" button. |
| `/terms-of-service` | `/terms-of-service` | `terms-of-service.dc.html` | Kept | Full text (5 paragraphs, now with sub-headings). |
| — | `/404` | `404.dc.html` | new | Not-found page. |

No route changed, so no redirects are required for existing pages. See `REDIRECTS.md` for safety-net redirects.

## Shared elements

| Old | New |
|---|---|
| Header nav (Home, About, "Apply Now"→/categories, Sponsorship, Judging panel, FAQs, Contact Us) + "Nominations Closed" button (linked to `#`) | `SiteHeader.dc.html`. "Apply Now" relabelled **Categories** (same URL) because applications are closed; status button now links to `/nominate-now`. Mobile menu added. |
| Footer: logo, newsletter, Nominate/Sponsor link columns, socials, ©, legal links, "Cookies settings" (`#`, non-functional) | `SiteFooter.dc.html`. Newsletter now posts to the AWS forms API with explicit CASL consent. Cookie settings opens a working preferences dialog. |

## Assets

| Asset | Original (Webflow CDN file) | New path |
|---|---|---|
| Logo (800×300 PNG, transparent) | `6a688859…_Business Magazine (6).png` | `assets/brand/logo.png` (unaltered) |
| Sponsorship deck PDF | `6976ebd3…_She & Success ICON Awards 2026.pdf` | `assets/docs/she-and-success-sponsorship-deck-2026.pdf` |
| Home images (11) | `relume-721550/721579/722741/722742/722743/721549/721554/721555`, `default-10/1/28` | `assets/img/home-*.jpeg`, `pillar-*.jpeg` |
| Category images (10) + hero | `relume-722700/722703/722699/722702/722701/721728/721729/721730/721733/721734`, `721593` | `assets/img/cat-*.jpeg`, `categories-hero.jpeg` |
| Sponsorship images (4) | `relume-721643/721646/721658/721659` | `assets/img/sponsor-*.jpeg` |
| About images (12) | `relume-721581/721684/721682/721683/722705/722706/722707/721585/721590/721589/721586/721591`, `SK Final … December 2025.jpg` | `assets/img/about-*`, `team-*`, `value-*`, `magazine-cover-dec-2025.jpg` |
| Judging images (4) | `4.jpg`, `105181.jpg`, `333536.jpg`, `13073.jpg` | `assets/img/judging-*.jpg` |
| Judge headshots (24) | e.g. `3.jpg`, `Tehmina A Chaudhry.jpg`, `square-image (2).jpg` … | `assets/judges/<first-last>.jpg` |
| Nominate images (2) | `relume-722729`, `relume-722730` | `assets/img/nominate-*.jpeg` |

## External links kept (not migratable — owned by other services)

| Link | Where | Why not migrated |
|---|---|---|
| Media kit — `docsend.com/v/yzwq9/sheandsuccess-media-kit` | Footer, Contact | DocSend viewer; file not downloadable without the owner's account. **Supply the PDF to host it locally.** |
| 3 magazine issues on Issuu | Home "Powered by" | Hosted publications; linked, not embedded. |
| Nomination form — `forms.canadiansme.ca/sheandsuccess2026-nominate-a-small-business` | Nominate page (when open) | Existing organization form system; kept as the nomination backend. |
| sheandsuccess.ca, /subscription | About, FAQ | Sister site. |
| Facebook, Instagram, X, LinkedIn | Footer | Social profiles. |

## Missing / not captured

- **Media kit file** (DocSend) — see above.
- **Favicon / social share image**: the old site set no favicon or `og:image` that we could detect. The logo is used as favicon and the home hero photo as share image — please confirm or supply preferred files.
- Alt text: the old site had alt text on only 2 images. New alt text was added for people (team, judges, magazine cover); decorative stock photos use empty `alt=""` so screen readers skip them.
