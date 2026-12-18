import { APIError } from 'payload'
import type { CollectionConfig } from 'payload'

import { hasRole, isAdmin, isAdminFieldLevel, ROLES } from '../access'
import { passwordProblem } from '../admin/passwordPolicy'
import { GROUP } from '../fields/helpers'

const isProd = process.env.NODE_ENV === 'production'

/** Staff logins for the admin panel. Same security rules as the CanadianSME CMS. */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email', 'roles', 'updatedAt'], group: GROUP.admin },
  auth: {
    tokenExpiration: 60 * 60 * 8, // log out after 8 hours
    maxLoginAttempts: 5, // then the account is locked...
    lockTime: 30 * 60 * 1000, // ...for 30 minutes
    useSessions: true,
    removeTokenFromResponses: true, // token only travels in the HttpOnly cookie
    cookies: { secure: isProd, sameSite: 'Lax' },
    forgotPassword: { expiration: 30 * 60 * 1000 },
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: isAdmin,
    delete: isAdmin,
    read: ({ req }) => {
      if (!req.user) return false
      if (hasRole(req.user as never, 'admin')) return true
      return { id: { equals: req.user.id } }
    },
    update: ({ req }) => {
      if (!req.user) return false
      if (hasRole(req.user as never, 'admin')) return true
      return { id: { equals: req.user.id } }
    },
    unlock: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      options: ROLES,
      saveToJWT: true,
      access: { create: isAdminFieldLevel, update: isAdminFieldLevel },
    },
  ],
  hooks: {
    beforeOperation: [
      ({ args, operation }) => {
        if (['create', 'update', 'resetPassword'].includes(operation)) {
          const problem = passwordProblem((args as { data?: { password?: unknown } })?.data?.password)
          if (problem) throw new APIError(problem, 400, undefined, true)
        }
        return args
      },
    ],
    beforeChange: [
      async ({ data, operation, req, originalDoc }) => {
        if (operation === 'create') {
          // The very first account is always an admin; afterwards only admins can add people.
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
          if (totalDocs === 0) data.roles = ['admin']
        }
        // Never let the last admin lose the admin role.
        if (operation === 'update' && hasRole(originalDoc, 'admin') && Array.isArray(data.roles) && !data.roles.includes('admin')) {
          const { totalDocs } = await req.payload.count({ collection: 'users', where: { roles: { contains: 'admin' } }, overrideAccess: true, req })
          if (totalDocs <= 1) throw new APIError('You cannot remove the last admin.', 400, undefined, true)
        }
        return data
      },
    ],
  },
  timestamps: true,
}
