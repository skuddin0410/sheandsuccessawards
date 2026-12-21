/**
 * Website URLs. Same addresses as the current sheandsuccessawards.ca, so links and Google's index keep working.
 * No trailing slash (as on the Webflow site).
 */
export const paths = {
  home: '/',
  about: '/about',
  categories: '/categories',
  category: (anchor: string) => `/categories#${anchor}`,
  sponsor: '/sponsors-partners',
  judging: '/judging-panel',
  faq: '/faq',
  contact: '/contact',
  nominate: '/nominate-now',
  privacy: '/privacy',
  terms: '/terms-of-service',
} as const

export const LEGAL_SLUGS = ['privacy', 'terms-of-service'] as const
export type LegalSlug = (typeof LEGAL_SLUGS)[number]

export const FORM_KINDS = ['contact', 'sponsorship', 'newsletter'] as const
export type FormKind = (typeof FORM_KINDS)[number]
