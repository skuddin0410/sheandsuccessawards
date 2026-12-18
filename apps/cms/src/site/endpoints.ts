/**
 * /api/site/*  — the website's data, in the shapes of packages/shared/src/site.ts, plus the endpoint that
 * receives the website's forms.
 *
 * Security: every read runs WITHOUT a user (`overrideAccess: false`), so only what the public may read comes
 * back. Form posts are validated here, rate-limited per address, and stored in the Inbox (form-submissions),
 * which only staff can read.
 */
import { createHash } from 'crypto'
import type { Endpoint, Payload, PayloadRequest, Where } from 'payload'
import {
  FORM_KINDS,
  LEGAL_SLUGS,
  type AboutData,
  type CategoriesData,
  type CategoryData,
  type ChromeData,
  type ContactData,
  type Faq,
  type FaqPageData,
  type FormKind,
  type HomeData,
  type JudgingData,
  type LegalData,
  type NominateData,
  type NominationStatus,
  type Package,
  type Person,
  type SponsorshipData,
} from '@ssa/shared'

import { getServerURL } from '../utilities/urls'
import { clean, obj, rows, str, texts, type Doc } from './common'

const PUBLIC = { overrideAccess: false as const }
/** CDN caching: fresh for a minute, then served while refreshed in the background. */
const CACHE = 'public, s-maxage=60, stale-while-revalidate=86400'
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': status === 200 ? CACHE : 'no-store', 'Access-Control-Allow-Origin': '*' } })
const param = (req: PayloadRequest, name: string) => (new URL(req.url || '', 'http://x').searchParams.get(name) || '').trim()

const base = () => getServerURL()
const c = <T = Doc>(v: unknown) => clean(v, base()) as T

const global = async (p: Payload, slug: string, depth = 1): Promise<Doc> => (await p.findGlobal({ slug: slug as never, depth, ...PUBLIC })) as Doc
async function findAll(p: Payload, collection: string, where?: Where, sort = 'order', depth = 1): Promise<Doc[]> {
  const r = await p.find({ collection: collection as never, where, sort, depth, limit: 1000, pagination: false, ...PUBLIC })
  return r.docs as Doc[]
}

/** Questions ticked for one page, in order. */
const faqsFor = async (p: Payload, page: string): Promise<Faq[]> =>
  (await findAll(p, 'faqs', { pages: { contains: page } }, 'order', 0)).map((f) => ({
    q: str(f.question),
    a: str(f.answer),
    ...(f.linkHref ? { link: { label: str(f.linkLabel) || 'Learn more →', href: str(f.linkHref) } } : {}),
  }))

const categoryOf = (d: Doc): CategoryData => ({
  name: str(d.name),
  anchor: str(d.anchor),
  tagline: str(d.tagline),
  description: str(d.description),
  image: c(d.image) || null,
  home: c(d.home) || {},
})
const personOf = (d: Doc): Person => ({ name: str(d.name), role: str(d.role), bio: str(d.bio), photo: c(d.photo) || null })

const ep = (name: string, fn: (req: PayloadRequest) => Promise<Response>): Endpoint => ({
  path: `/site/${name}`,
  method: 'get',
  handler: async (req) => {
    try {
      return await fn(req)
    } catch (err) {
      req.payload.logger.error(`site/${name}: ${(err as Error).message}`)
      return Response.json({ error: 'Server error' }, { status: 500 })
    }
  },
})

/** A page global, cleaned (pictures as Img, no ids), without its own keys we add separately. */
const pageOf = async (p: Payload, slug: string) => c<Doc>(await global(p, slug))

export const siteEndpoints: Endpoint[] = [
  ep('chrome', async (req) => {
    const p = req.payload
    const [s, nav] = await Promise.all([global(p, 'site-settings'), global(p, 'navigation', 0)])
    const status = (['open', 'upcoming', 'closed'].includes(str(s.nominationStatus)) ? str(s.nominationStatus) : 'closed') as NominationStatus
    const deckDoc = obj(s.sponsorshipDeck)
    const deckUrl = deckDoc?.url ? (str(deckDoc.url).startsWith('/') ? base() + str(deckDoc.url) : str(deckDoc.url)) : ''
    const mediaKitUrl = str(s.mediaKitUrl)
    const messages = obj(s.statusMessages) || {}
    const data: ChromeData = {
      logo: c(s.logo) || null,
      logoAlt: str(s.logoAlt) || 'She & Success Business Awards',
      status,
      year: Number(s.nominationYear) || new Date().getFullYear(),
      formUrl: str(s.nominationFormUrl),
      statusMessages: {
        open: c(messages.open) || {},
        upcoming: c(messages.upcoming) || {},
        closed: c(messages.closed) || {},
      },
      timeline: c(s.timeline) || [],
      contactEmail: str(s.contactEmail),
      deckUrl,
      mediaKitUrl,
      nav: rows(nav.main).map((l) => ({ label: str(l.label), href: str(l.href) || '#', newTab: Boolean(l.newTab) })),
      footerColumns: rows(nav.footer).map((col) => ({
        title: str(col.title),
        links: rows(col.links).map((l) => {
          if (l.special === 'deck' && deckUrl) return { label: str(l.label), href: deckUrl, download: 'She-and-Success-Sponsorship-Deck.pdf' }
          if (l.special === 'mediaKit' && mediaKitUrl) return { label: str(l.label), href: mediaKitUrl, newTab: true }
          return { label: str(l.label), href: str(l.href) || '#', newTab: Boolean(l.newTab) }
        }),
      })),
      socials: rows(s.socials).map((x) => ({ network: str(x.network), label: str(x.label), href: str(x.href) })),
      newsletterText: str(s.newsletterText),
      consentText: str(s.consentText),
      copyright: str(s.copyright),
    }
    return json(data)
  }),

  ep('home', async (req) => {
    const p = req.payload
    const [h, cats, faqs] = await Promise.all([pageOf(p, 'homepage'), findAll(p, 'award-categories', { 'home.show': { equals: true } }, 'home.order'), faqsFor(p, 'home')])
    return json({ ...h, categoryCards: cats.map(categoryOf), faqs } as HomeData)
  }),

  ep('about', async (req) => {
    const p = req.payload
    const [a, team] = await Promise.all([pageOf(p, 'about-page'), findAll(p, 'team-members')])
    return json({ ...a, people: team.map(personOf) } as AboutData)
  }),

  ep('categories', async (req) => {
    const p = req.payload
    const [pg, cats, faqs] = await Promise.all([pageOf(p, 'categories-page'), findAll(p, 'award-categories'), faqsFor(p, 'categories')])
    return json({ ...pg, categories: cats.map(categoryOf), faqs } as CategoriesData)
  }),

  ep('sponsorship', async (req) => {
    const p = req.payload
    const [pg, pk] = await Promise.all([pageOf(p, 'sponsorship-page'), findAll(p, 'sponsorship-packages', undefined, 'order', 0)])
    const list: Package[] = pk.map((d) => ({
      name: str(d.name),
      heading: str(d.heading) || str(d.name),
      tagline: str(d.tagline),
      price: str(d.price),
      features: texts(d.features),
      placement: d.placement === 'champion' ? 'champion' : 'grid',
    }))
    return json({ ...pg, list } as SponsorshipData)
  }),

  ep('judging', async (req) => {
    const p = req.payload
    const pg = await pageOf(p, 'judging-page')
    const year = str(obj(pg.panel)?.year) || String(new Date().getFullYear())
    const judges = await findAll(p, 'judges', { year: { equals: year } })
    return json({ ...pg, judges: judges.map(personOf) } as JudgingData)
  }),

  ep('faq', async (req) => {
    const p = req.payload
    const [pg, faqs] = await Promise.all([pageOf(p, 'faq-page'), faqsFor(p, 'faq')])
    return json({ ...pg, faqs } as FaqPageData)
  }),

  ep('contact', async (req) => json((await pageOf(req.payload, 'contact-page')) as ContactData)),

  ep('nominate', async (req) => {
    const p = req.payload
    const [pg, faqs] = await Promise.all([pageOf(p, 'nominate-page'), faqsFor(p, 'nominate')])
    return json({ ...pg, faqs } as NominateData)
  }),

  ep('legal', async (req) => {
    const p = req.payload
    const slug = param(req, 'slug')
    if (!(LEGAL_SLUGS as readonly string[]).includes(slug)) return json({ error: 'Page not found' }, 404)
    const doc = (await findAll(p, 'legal-pages', { slug: { equals: slug } }, 'title'))[0]
    if (!doc) return json({ error: 'Page not found' }, 404)
    const d = c<Doc>(doc)
    const faqs = d.faq?.show ? await faqsFor(p, slug === 'privacy' ? 'privacy' : 'none') : []
    const data: LegalData = {
      title: str(d.title),
      lead: str(d.lead),
      body: rows(d.body).map((b) => ({ kind: b.kind, text: str(b.text) })),
      faq: d.faq || {},
      faqs,
      cta: d.cta || {},
      seo: d.seo || {},
    }
    return json(data)
  }),

  /** The website's forms (posted by the website's server, which adds the visitor's address). */
  {
    path: '/site/forms/:kind',
    method: 'post',
    handler: async (req) => {
      const kind = String(req.routeParams?.kind || '') as FormKind
      if (!(FORM_KINDS as readonly string[]).includes(kind)) return json({ message: 'Unknown form.' }, 404)
      let body: Doc = {}
      try {
        body = (await req.json?.()) || {}
      } catch {
        return json({ message: 'Invalid request.' }, 400)
      }
      const ip = str(req.headers.get('x-visitor-ip')) || str(req.headers.get('x-forwarded-for')).split(',')[0].trim() || 'unknown'
      if (tooMany(ip)) return json({ message: 'Too many messages from your connection. Please try again in a few minutes, or email us.' }, 429)
      // Honeypot: bots fill the hidden field. Pretend it worked and store nothing.
      if (str(body.company_website)) return json({ ok: true })

      const result = validate(kind, body)
      if ('fields' in result) return json({ message: 'Please fix the highlighted fields.', fields: result.fields }, 400)
      try {
        await req.payload.create({ collection: 'form-submissions', overrideAccess: true, data: result.data as never })
      } catch (err) {
        req.payload.logger.error(`forms/${kind}: ${(err as Error).message}`)
        return json({ message: 'Something went wrong on our side. Please try again, or email us.' }, 500)
      }
      return json({ ok: true })
    },
  },
]

/* ------------------------------------------------------------------ forms */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[+()\d\s.-]{7,20}$/
const cut = (v: unknown, max: number) => str(v).trim().slice(0, max)

function validate(kind: FormKind, b: Doc): { data: Doc } | { fields: Record<string, string> } {
  const e: Record<string, string> = {}
  const email = cut(b.email, 200)
  if (!EMAIL.test(email)) e.email = 'Enter a valid email address, like name@example.com.'
  if (kind === 'newsletter') {
    if (b.consent !== true) e.consent = 'Please check the consent box so we can email you.'
    if (Object.keys(e).length) return { fields: e }
    return {
      data: { kind, status: 'new', email, summary: `Newsletter — ${email}`, consent: cut(b.consentText, 400) || 'Yes', page: cut(b.page, 200) },
    }
  }
  const firstName = cut(b.firstName, 100)
  const lastName = cut(b.lastName, 100)
  const phone = cut(b.phone, 30)
  const message = cut(b.message, 5000)
  if (!firstName) e.firstName = 'Enter your first name.'
  if (!lastName) e.lastName = 'Enter your last name.'
  if (phone && !PHONE.test(phone)) e.phone = 'Enter a valid phone number or leave it blank.'
  if (message.length < 10) e.message = 'Tell us a little more (at least 10 characters).'
  if (b.privacyConsent !== true) e.agree = 'Please agree to the privacy policy.'
  const company = cut(b.company, 200)
  if (kind === 'sponsorship' && !company) e.company = 'Enter your organization.'
  const topic = cut(b.topic, 100)
  if (kind === 'contact' && !topic) e.topic = 'Choose what you are interested in.'
  if (Object.keys(e).length) return { fields: e }
  const name = `${firstName} ${lastName}`
  const pkg = cut(b.tier, 100)
  return {
    data: {
      kind,
      status: 'new',
      name,
      email,
      phone,
      company,
      topic,
      package: pkg,
      message,
      consent: 'Agreed to the privacy policy',
      page: cut(b.page, 200),
      summary: kind === 'sponsorship' ? `Sponsorship — ${company || name}${pkg ? ` (${pkg})` : ''}` : `${topic || 'Contact'} — ${name}`,
    },
  }
}

/** At most 5 messages per address per 10 minutes (per running copy of the CMS). Addresses are hashed. */
const hits = new Map<string, number[]>()
function tooMany(ip: string): boolean {
  const key = createHash('sha256').update(ip).digest('hex').slice(0, 16)
  const now = Date.now()
  const list = (hits.get(key) || []).filter((t) => now - t < 10 * 60_000)
  list.push(now)
  hits.set(key, list)
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 10 * 60_000)) hits.delete(k)
  return list.length > 5
}

