import type { Access, FieldAccess, PayloadRequest } from 'payload'

export type Role = 'admin' | 'editor'

export const ROLES: { label: string; value: Role }[] = [
  { label: 'Admin — everything, including users and settings', value: 'admin' },
  { label: 'Editor — all website content (pages, categories, judges, packages, FAQs, media) and the inbox', value: 'editor' },
]

type UserLike = { id?: number | string; roles?: Role[] | null } | null | undefined

export const hasRole = (user: UserLike, ...roles: Role[]): boolean =>
  Boolean(user && Array.isArray(user.roles) && user.roles.some((r) => roles.includes(r)))

const userOf = (req: PayloadRequest): UserLike => req.user as UserLike

export const anyone: Access = () => true
export const authenticated: Access = ({ req }) => Boolean(req.user)
export const authenticatedField: FieldAccess = ({ req }) => Boolean(req.user)
export const isAdmin: Access = ({ req }) => hasRole(userOf(req), 'admin')
export const isAdminFieldLevel: FieldAccess = ({ req }) => hasRole(userOf(req), 'admin')
/** Admins and editors: everything that appears on the website. */
export const isStaff: Access = ({ req }) => hasRole(userOf(req), 'admin', 'editor')

/** Public sees published documents only; logged-in staff see drafts too. */
export const publishedOrStaff: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}
