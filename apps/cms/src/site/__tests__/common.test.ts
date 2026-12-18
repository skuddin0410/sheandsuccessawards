import assert from 'node:assert/strict'
import { test } from 'node:test'

import { clean, mediaUrl } from '../common'

const BASE = 'https://cms.example.ca'
const pic = {
  id: 4,
  alt: 'A',
  filename: 'a.jpeg',
  mimeType: 'image/jpeg',
  url: '/api/media/file/a.jpeg',
  width: 1000,
  height: 667,
  sizes: { card: { url: '/api/media/file/a-640.webp' }, medium: { url: '/api/media/file/a-960.webp' } },
}

test('mediaUrl falls back to the largest smaller WebP size', () => {
  assert.equal(mediaUrl(pic, BASE, 'large'), `${BASE}/api/media/file/a-960.webp`)
  assert.equal(mediaUrl(pic, BASE, 'card'), `${BASE}/api/media/file/a-640.webp`)
})

test('clean turns pictures into Img, drops ids and timestamps, keeps the rest', () => {
  const out = clean({ id: 1, updatedAt: 'x', hero: { heading: 'H', image: pic }, list: [{ id: 'r1', text: 't' }] }, BASE) as Record<string, any>
  assert.deepEqual(out.list, [{ text: 't' }])
  assert.equal(out.hero.heading, 'H')
  assert.equal(out.hero.image.src, `${BASE}/api/media/file/a-960.webp`)
  assert.equal(out.hero.image.full, `${BASE}/api/media/file/a.jpeg`)
  assert.equal(out.id, undefined)
  assert.equal(out.updatedAt, undefined)
})

test('clean turns a PDF into its URL', () => {
  assert.equal(clean({ filename: 'd.pdf', mimeType: 'application/pdf', url: '/api/documents/file/d.pdf' }, BASE), `${BASE}/api/documents/file/d.pdf`)
})
