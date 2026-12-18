/**
 * Loads the current sheandsuccessawards.ca content into the CMS: every page, menu, category, judge, package,
 * team member, FAQ and legal page, word for word, with all pictures (from apps/cms/seed-files).
 *
 *   pnpm seed             fills only what is empty (safe to run again)
 *   pnpm seed --reset     replaces everything the seed manages (local/staging only!)
 *   pnpm seed --if-empty  used by every Amplify build: fills a brand-new, empty database only
 *                         (Site settings never saved). Once anything has been saved it does nothing.
 */
import { readFileSync } from 'fs'
import path from 'path'
import { getPayload, type Payload } from 'payload'
import { fileURLToPath } from 'url'

import config from '../payload.config'
import * as C from '../seed/content'

/* eslint-disable @typescript-eslint/no-explicit-any */
const dirname = path.dirname(fileURLToPath(import.meta.url))
const FILES = path.resolve(dirname, '../../seed-files')
const RESET = process.argv.includes('--reset')
const IF_EMPTY = process.argv.includes('--if-empty')

/** A new context object for every call (the storage plugin keeps a per-call flag on it). */
const ctx = () => ({ context: { seeding: true } })
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', pdf: 'application/pdf' }

const mediaCache = new Map<string, number>()
async function mediaFor(payload: Payload, file: string, alt: string): Promise<number> {
  const key = file
  const hit = mediaCache.get(key)
  if (hit) return hit
  const name = file.split('/').pop() as string
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0, pagination: false })
  let id = existing.docs[0]?.id as number | undefined
  if (!id) {
    const data = readFileSync(path.join(FILES, file))
    const doc = await payload.create({
      collection: 'media',
      data: { alt },
      file: { data, mimetype: MIME[name.split('.').pop()!.toLowerCase()], name, size: data.length },
      ...ctx(),
    })
    id = doc.id as number
    console.log(`  + picture ${file}`)
  }
  mediaCache.set(key, id)
  return id
}

/** Replaces every { __img } in the data with the id of its uploaded picture. */
async function withMedia(payload: Payload, v: any): Promise<any> {
  // One at a time: two uploads of the same file at once would clash.
  if (Array.isArray(v)) {
    const out: any[] = []
    for (const x of v) out.push(await withMedia(payload, x))
    return out
  }
  if (v && typeof v === 'object') {
    if ('__img' in v) return mediaFor(payload, v.__img, v.alt)
    const out: any = {}
    for (const [k, x] of Object.entries(v)) out[k] = await withMedia(payload, x)
    return out
  }
  return v
}

async function seedGlobal(payload: Payload, slug: string, data: any) {
  const current = (await payload.findGlobal({ slug: slug as never, depth: 0 })) as any
  if (current?.updatedAt && !RESET) {
    console.log(`= ${slug} (already saved, kept)`)
    return
  }
  await payload.updateGlobal({ slug: slug as never, data: await withMedia(payload, data), ...ctx() })
  console.log(`✓ ${slug}`)
}

async function seedCollection(payload: Payload, collection: string, docs: any[]) {
  const { totalDocs } = await payload.count({ collection: collection as never })
  if (totalDocs && !RESET) {
    console.log(`= ${collection} (${totalDocs} already, kept)`)
    return
  }
  if (RESET && totalDocs) await payload.delete({ collection: collection as never, where: { id: { exists: true } }, ...ctx() })
  for (const d of docs) await (payload.create as any)({ collection, data: await withMedia(payload, d), ...ctx() })
  console.log(`✓ ${collection} (${docs.length})`)
}

async function main() {
  const payload = await getPayload({ config })
  if (IF_EMPTY && process.env.SEED_ON_DEPLOY !== 'true') {
    const s = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })) as any
    if (s?.updatedAt) {
      console.log('Seed skipped: the CMS already has content.')
      process.exit(0)
    }
  }

  // The sponsorship deck (PDF) goes to Documents.
  let deck = (await payload.find({ collection: 'documents', limit: 1, depth: 0 })).docs[0]?.id
  if (!deck) {
    const name = 'she-and-success-sponsorship-deck-2026.pdf'
    const data = readFileSync(path.join(FILES, name))
    deck = (await payload.create({ collection: 'documents', data: { title: 'Sponsorship deck 2026' }, file: { data, mimetype: 'application/pdf', name, size: data.length }, ...ctx() })).id
    console.log('✓ documents (sponsorship deck)')
  }

  await seedGlobal(payload, 'site-settings', { ...C.siteSettings, sponsorshipDeck: deck })
  await seedGlobal(payload, 'navigation', C.navigation)
  await seedGlobal(payload, 'homepage', C.homepage)
  await seedGlobal(payload, 'about-page', C.aboutPage)
  await seedGlobal(payload, 'categories-page', C.categoriesPage)
  await seedGlobal(payload, 'sponsorship-page', C.sponsorshipPage)
  await seedGlobal(payload, 'judging-page', C.judgingPage)
  await seedGlobal(payload, 'faq-page', C.faqPage)
  await seedGlobal(payload, 'contact-page', C.contactPage)
  await seedGlobal(payload, 'nominate-page', C.nominatePage)

  await seedCollection(payload, 'award-categories', C.categories)
  await seedCollection(payload, 'judges', C.judges)
  await seedCollection(payload, 'sponsorship-packages', C.packages)
  await seedCollection(payload, 'team-members', C.team)
  await seedCollection(payload, 'faqs', C.faqs)
  await seedCollection(payload, 'legal-pages', C.legalPages)

  console.log('Seed finished.')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
