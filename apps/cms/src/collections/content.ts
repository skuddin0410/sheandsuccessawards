import path from 'path'
import type { CollectionConfig, Field } from 'payload'
import { fileURLToPath } from 'url'

import { anyone, isAdmin, isStaff } from '../access'
import { GROUP, image, orderField, textList, validUrl, yearField } from '../fields/helpers'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const access = { read: anyone, create: isStaff, update: isStaff, delete: isStaff }

/** The ten award categories (Categories page, and the cards on the homepage). */
export const AwardCategories: CollectionConfig = {
  slug: 'award-categories',
  labels: { singular: 'Award category', plural: 'Award categories' },
  admin: { group: GROUP.awards, useAsTitle: 'name', defaultColumns: ['name', 'tagline', 'order'] },
  defaultSort: 'order',
  access,
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'anchor',
      type: 'text',
      required: true,
      unique: true,
      label: 'Link name',
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]+$/.test(v) ? true : 'Lower-case letters, numbers and dashes only'),
      admin: { position: 'sidebar', description: 'The category is linked as /categories#this-name. Do not change it once it is shared.' },
    },
    { name: 'tagline', type: 'text', required: true, label: 'Sub-heading (italic line under the name)' },
    { name: 'description', type: 'textarea', required: true },
    image('image', 'Picture'),
    orderField,
    {
      name: 'home',
      type: 'group',
      label: 'Card on the homepage',
      fields: [
        { name: 'show', type: 'checkbox', label: 'Show this category on the homepage', defaultValue: false },
        { name: 'featured', type: 'checkbox', label: 'Large card (right half on wide screens)', defaultValue: false },
        { name: 'order', type: 'number', label: 'Position among the homepage cards', defaultValue: 0 },
        { name: 'eyebrow', type: 'text', label: 'Small heading above the title (e.g. Recognition)' },
        { name: 'title', type: 'textarea', label: 'Title on the card', admin: { description: 'Leave empty to use the name. A line break here breaks the line on the card.' } },
        { name: 'text', type: 'textarea', label: 'Text on the card', admin: { description: 'Leave empty to use the sub-heading.' } },
      ],
    },
  ],
}

/** Judges, filed by year (the Judging panel page shows the year chosen on that page). */
export const Judges: CollectionConfig = {
  slug: 'judges',
  labels: { singular: 'Judge', plural: 'Judges' },
  admin: { group: GROUP.awards, useAsTitle: 'name', defaultColumns: ['name', 'role', 'year', 'order'], listSearchableFields: ['name', 'role'] },
  defaultSort: 'order',
  access,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'textarea', required: true, label: 'Title and organization' },
    { name: 'bio', type: 'textarea', required: true, label: 'Short biography' },
    image('photo', 'Photo (square)'),
    yearField('The awards year this judge served (e.g. 2026).'),
    orderField,
  ],
}

/** Sponsorship packages on the Sponsorship page (and the choices in its inquiry form). */
export const SponsorshipPackages: CollectionConfig = {
  slug: 'sponsorship-packages',
  labels: { singular: 'Sponsorship package', plural: 'Sponsorship packages' },
  admin: { group: GROUP.awards, useAsTitle: 'name', defaultColumns: ['name', 'price', 'placement', 'order'] },
  defaultSort: 'order',
  access,
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'Also the choice in the inquiry form.' } },
    { name: 'heading', type: 'text', label: 'Name shown on the card', admin: { description: 'Leave empty to use the name.' } },
    { name: 'tagline', type: 'text', required: true },
    { name: 'price', type: 'text', required: true, admin: { description: 'As shown, e.g. $18,000' } },
    textList('features', 'Features'),
    {
      name: 'placement',
      type: 'select',
      required: true,
      defaultValue: 'grid',
      options: [
        { label: 'Main packages (two per row)', value: 'grid' },
        { label: 'Category Champion section (one wide card)', value: 'champion' },
      ],
      admin: { position: 'sidebar' },
    },
    orderField,
  ],
}

/** The people in "Meet the team" on the About page. */
export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  labels: { singular: 'Team member', plural: 'Team' },
  admin: { group: GROUP.awards, useAsTitle: 'name', defaultColumns: ['name', 'role', 'order'] },
  defaultSort: 'order',
  access,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text', required: true },
    { name: 'bio', type: 'textarea', required: true },
    image('photo', 'Photo (square)'),
    orderField,
  ],
}

export const FAQ_PAGES = [
  { label: 'Homepage', value: 'home' },
  { label: 'Categories', value: 'categories' },
  { label: 'FAQ page', value: 'faq' },
  { label: 'Nominate', value: 'nominate' },
  { label: 'Privacy policy', value: 'privacy' },
] as const

/** Questions and answers. Each one shows on the pages ticked; the first half fills the left column. */
export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'FAQ', plural: 'FAQs' },
  admin: { group: GROUP.pages, useAsTitle: 'question', defaultColumns: ['question', 'pages', 'order'], listSearchableFields: ['question', 'answer'] },
  defaultSort: 'order',
  access,
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true },
    {
      type: 'row',
      fields: [
        { name: 'linkLabel', type: 'text', label: 'Link under the answer (optional)', admin: { description: 'e.g. Go to the Nominate page →' } },
        { name: 'linkHref', type: 'text', label: 'Link', validate: validUrl },
      ],
    },
    {
      name: 'pages',
      type: 'select',
      hasMany: true,
      required: true,
      options: [...FAQ_PAGES],
      admin: { position: 'sidebar', description: 'Pages this question appears on.' },
    },
    orderField,
  ],
}

const paragraphHelp = 'Links: write [text](/contact) or [text](https://…).'

/** Privacy policy and Terms of service. */
export const LegalPages: CollectionConfig = {
  slug: 'legal-pages',
  labels: { singular: 'Legal page', plural: 'Legal pages' },
  admin: { group: GROUP.pages, useAsTitle: 'title', defaultColumns: ['title', 'slug'] },
  access: { ...access, create: isAdmin, delete: isAdmin },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Page title' },
    {
      name: 'slug',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: '/privacy', value: 'privacy' },
        { label: '/terms-of-service', value: 'terms-of-service' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'lead', type: 'textarea', label: 'Text beside the title (gold band)' },
    {
      name: 'body',
      type: 'array',
      label: 'Text',
      admin: { description: paragraphHelp },
      fields: [
        {
          name: 'kind',
          type: 'select',
          required: true,
          defaultValue: 'p',
          options: [
            { label: 'Paragraph', value: 'p' },
            { label: 'Big heading', value: 'h2' },
            { label: 'Heading', value: 'h3' },
            { label: '"Open cookie settings" button', value: 'cookies' },
          ],
        },
        { name: 'text', type: 'textarea', admin: { condition: (_, s) => s?.kind !== 'cookies' } },
      ],
    },
    {
      name: 'faq',
      type: 'group',
      label: 'Questions section (FAQs ticked for this page)',
      fields: [
        { name: 'show', type: 'checkbox', defaultValue: false },
        { name: 'heading', type: 'text' },
        { name: 'text', type: 'text' },
        { name: 'moreHeading', type: 'text', label: 'Heading under the questions' },
        { name: 'moreText', type: 'text', label: 'Text under the questions' },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      label: 'Closing section',
      fields: [
        { name: 'show', type: 'checkbox', defaultValue: false },
        { name: 'line1', type: 'text', label: 'Heading, line 1' },
        { name: 'line2', type: 'text', label: 'Heading, line 2' },
        { name: 'text', type: 'text' },
      ],
    },
    seoGroup(),
  ],
}

/** Messages sent from the website. Created only by the website's forms (never by hand). */
export const FormSubmissions: CollectionConfig = {
  slug: 'form-submissions',
  labels: { singular: 'Message', plural: 'Messages' },
  admin: {
    group: GROUP.inbox,
    useAsTitle: 'summary',
    defaultColumns: ['summary', 'kind', 'status', 'createdAt'],
    listSearchableFields: ['email', 'name', 'company', 'message'],
    description: 'Contact form messages, sponsorship inquiries and newsletter sign-ups from the website. Newest first.',
  },
  defaultSort: '-createdAt',
  access: { read: isStaff, create: () => false, update: isStaff, delete: isAdmin },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'kind',
          type: 'select',
          required: true,
          options: [
            { label: 'Contact form', value: 'contact' },
            { label: 'Sponsorship inquiry', value: 'sponsorship' },
            { label: 'Newsletter sign-up', value: 'newsletter' },
          ],
          admin: { readOnly: true },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'new',
          options: [
            { label: 'New', value: 'new' },
            { label: 'In progress', value: 'in-progress' },
            { label: 'Done', value: 'done' },
            { label: 'Spam', value: 'spam' },
          ],
        },
      ],
    },
    { name: 'summary', type: 'text', admin: { readOnly: true } },
    ...readOnly([
      { name: 'name', type: 'text' },
      { name: 'email', type: 'email' },
      { name: 'phone', type: 'text' },
      { name: 'company', type: 'text', label: 'Organization' },
      { name: 'topic', type: 'text', label: 'Interested in' },
      { name: 'package', type: 'text', label: 'Package of interest' },
      { name: 'message', type: 'textarea' },
      { name: 'consent', type: 'text', label: 'Consent given' },
      { name: 'page', type: 'text', label: 'Sent from page' },
    ]),
    { name: 'notes', type: 'textarea', label: 'Team notes', admin: { description: 'Follow-up notes (only staff see these).' } },
  ],
  timestamps: true,
}

function readOnly(fields: Field[]): Field[] {
  return fields.map((f) => ({ ...f, admin: { ...('admin' in f ? f.admin : {}), readOnly: true } }) as Field)
}

/** Title, description and share picture for search engines and social media. */
export function seoGroup(): Field {
  return {
    name: 'seo',
    type: 'group',
    label: 'Search & sharing',
    admin: { description: 'What Google and social media show for this page.' },
    fields: [
      { name: 'title', type: 'text', label: 'Page title (browser tab and Google)' },
      { name: 'description', type: 'textarea' },
      image('image', 'Share picture (optional)'),
    ],
  }
}

/** PDFs and other files (the sponsorship deck). */
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents' },
  admin: { group: GROUP.library, useAsTitle: 'title', defaultColumns: ['title', 'filename', 'updatedAt'] },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  fields: [{ name: 'title', type: 'text', required: true }],
  upload: {
    staticDir: path.resolve(dirname, '../../public/documents'),
    mimeTypes: ['application/pdf'],
  },
}
