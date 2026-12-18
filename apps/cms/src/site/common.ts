/**
 * Pure helpers for the /api/site mappers. No Payload imports: everything takes plain documents
 * (as Payload returns them, relations populated) and returns plain JSON, so it can be unit-tested.
 */
import type { Img, Link } from '@ssa/shared'

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Doc = Record<string, any>

export const obj = (v: unknown): Doc | null => (v && typeof v === 'object' ? (v as Doc) : null)
export const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
export const rows = <T = Doc>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
export const texts = (v: unknown): string[] => rows<Doc>(v).map((r) => str(r?.text)).filter(Boolean)

export type Size = 'thumbnail' | 'portrait' | 'card' | 'medium' | 'large' | 'xlarge'
/** Generated WebP sizes, smallest first (widths 300, 260, 640, 960, 1280, 1920). */
const SIZES: Size[] = ['thumbnail', 'portrait', 'card', 'medium', 'large', 'xlarge']

/**
 * Public URL of an image, as light as possible: the requested WebP size; if the original was too small
 * for it, the largest generated WebP below it (a size is only missing when the original is narrower, so
 * that one is close to the original's own width); the original file only when no WebP size exists at all.
 * Entries the seed could not download use their original address. Local-storage URLs are made absolute.
 */
export const mediaUrl = (m: unknown, base: string, size: Size = 'medium'): string => {
  const d = obj(m)
  if (!d) return ''
  let u = ''
  if (/^image\//.test(str(d.mimeType)) && !/svg|gif/.test(str(d.mimeType))) {
    const want = SIZES.indexOf(size)
    // The thumbnail is cropped square: it only stands in for itself, never for a wider picture.
    const lowest = size === 'thumbnail' ? 0 : 1
    for (let i = want; i >= lowest && !u; i--) {
      const s = SIZES[i]
      if (d.sizes?.[s]?.url) u = str(d.sizes[s].url)
    }
  }
  if (!u && d.filename) u = str(d.url)
  if (!u) u = str(d.sourceUrl)
  if (!u) return ''
  return u.startsWith('/') ? `${base.replace(/\/$/, '')}${u}` : u
}
export const mediaAlt = (m: unknown): string => str(obj(m)?.alt)

export const link = (v: unknown, fallback: Partial<Link> = {}): Link => {
  const d = obj(v) || {}
  return { label: str(d.label) || str(fallback.label), href: str(d.href) || str(fallback.href) || '#', newTab: Boolean(d.newTab ?? fallback.newTab) }
}

/** An uploaded picture as the website uses it. */
export const imgOf = (m: unknown, base: string): Img | null => {
  const d = obj(m)
  const src = mediaUrl(d, base, 'large')
  if (!d || !src) return null
  const full = str(d.url) ? (str(d.url).startsWith('/') ? base.replace(/\/$/, '') + str(d.url) : str(d.url)) : src
  return { src, sm: mediaUrl(d, base, 'card') || src, full, alt: str(d.alt), ...(d.width ? { w: Number(d.width), h: Number(d.height) } : {}) }
}

const DROP = new Set(['id', 'createdAt', 'updatedAt', 'globalType', '_status', 'blockName'])
const isMedia = (d: Doc) => 'mimeType' in d && 'filename' in d && /^image\//.test(str(d.mimeType)) || ('sourceUrl' in d && 'alt' in d && 'focalX' in d)
const isFile = (d: Doc) => 'mimeType' in d && 'filename' in d && !/^image\//.test(str(d.mimeType))

/**
 * A document as the website needs it: pictures become Img, files become their URL, ids and timestamps go.
 * Everything else is copied as it is.
 */
export const clean = (v: unknown, base: string): unknown => {
  if (Array.isArray(v)) return v.map((x) => clean(x, base))
  const d = obj(v)
  if (!d) return v
  if (isMedia(d)) return imgOf(d, base)
  if (isFile(d)) return str(d.url).startsWith('/') ? base.replace(/\/$/, '') + str(d.url) : str(d.url)
  const out: Doc = {}
  for (const [k, x] of Object.entries(d)) if (!DROP.has(k)) out[k] = clean(x, base)
  return out
}
