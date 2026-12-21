import type { Field } from 'payload'

/** Admin sidebar groups (order of first appearance = order in the sidebar). */
export const GROUP = {
  inbox: 'Inbox',
  awards: 'Awards',
  pages: 'Website pages',
  library: 'Library',
  settings: 'Settings',
  admin: 'Admin settings',
} as const

/** https:// (or a site path starting with /), tel: or mailto: — never javascript:, data: etc. */
export const validUrl = (v: unknown) =>
  !v || (typeof v === 'string' && (/^https?:\/\/[^\s]+$/i.test(v) || /^\/[^\s]*$/.test(v) || /^#[\w-]*$/.test(v) || /^(tel|mailto):[^\s]+$/i.test(v)))
    ? true
    : 'Use a full https:// link, a site path starting with /, or tel:/mailto:'

export const urlField = (name: string, label?: string, description?: string, required = false): Field => ({
  name,
  type: 'text',
  label,
  required,
  validate: validUrl,
  admin: description ? { description } : undefined,
})

export const image = (name: string, label?: string, description?: string): Field => ({
  name,
  type: 'upload',
  relationTo: 'media',
  label,
  admin: description ? { description } : undefined,
})

/** A list of short texts (stored as rows of { text }). */
export const textList = (name: string, label: string, description?: string, textarea = false): Field => ({
  name,
  type: 'array',
  label,
  admin: { description },
  fields: [textarea ? { name: 'text', type: 'textarea', required: true } : { name: 'text', type: 'text', required: true }],
})

/** A list of images. */
export const imageList = (name: string, label: string, description?: string): Field => ({
  name,
  type: 'array',
  label,
  admin: { description },
  fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }],
})

/** Button / link: label + URL (+ open in a new tab). */
export const linkGroup = (name: string, label: string, description?: string): Field => ({
  name,
  type: 'group',
  label,
  admin: { description },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'href', type: 'text', label: 'Link', validate: validUrl },
        { name: 'newTab', type: 'checkbox', label: 'Open in a new tab' },
      ],
    },
  ],
})

/** Title + description pairs. */
export const pairs = (name: string, label: string, a = 'Title', b = 'Text', description?: string): Field => ({
  name,
  type: 'array',
  label,
  admin: { description },
  fields: [
    { name: 't', type: 'text', label: a, required: true },
    { name: 'd', type: 'textarea', label: b, required: true },
  ],
})

/** Eyebrow, title and lead of the dark header band at the top of an inner page. */
export const pageHeader = (description = 'The dark band at the top of the page.'): Field => ({
  name: 'header',
  type: 'group',
  label: 'Page header',
  admin: { description },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Small heading (gold, capitals)' },
    { name: 'title', type: 'text', required: true },
    { name: 'lead', type: 'textarea', label: 'Text under the title' },
  ],
})

export const orderField: Field = {
  name: 'order',
  type: 'number',
  defaultValue: 0,
  index: true,
  admin: { position: 'sidebar', description: 'Lower numbers show first.' },
}

export const yearField = (description: string): Field => ({
  name: 'year',
  type: 'text',
  required: true,
  index: true,
  validate: (v: unknown) => (typeof v === 'string' && /^(19|20)\d{2}$/.test(v) ? true : 'A year like 2025'),
  admin: { position: 'sidebar', description },
})
