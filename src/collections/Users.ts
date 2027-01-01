import { APIError, type CollectionConfig } from 'payload'
import { isAdmin, isAdminField, isAdminOrSelf } from '@/access'
import { auditChange, auditDelete } from '@/hooks/audit'
import { checkCodeWithPassword, noLoginByReset, twoStepEndpoints, twoStepFields, spendCode } from '@/lib/server/two-step'

const adminEmails = () =>
  (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email', 'role'], group: 'Admin' },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: isAdmin,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
    unlock: isAdmin,
  },
  endpoints: twoStepEndpoints,
  hooks: {
    beforeOperation: [checkCodeWithPassword],
    beforeLogin: [spendCode],
    afterLogin: [noLoginByReset],
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req, overrideAccess: true })
        if (totalDocs > 0) return data
        // Payload lets the first visitor to /admin create an account. On the live site, only
        // the people named in ADMIN_EMAILS may do that.
        const allowed = adminEmails().includes(String(data.email ?? '').toLowerCase())
        if (process.env.NODE_ENV === 'production' && !allowed) {
          throw new APIError('This email is not allowed to create the first account.', 403, undefined, true)
        }
        return { ...data, role: 'admin' }
      },
    ],
    afterChange: [
      (args) => {
        // Logging in also saves the user document. Only record real edits.
        const { doc, previousDoc, operation } = args
        const changed = ['name', 'email', 'role'].some((key) => doc[key] !== previousDoc?.[key])
        return operation === 'create' || changed ? auditChange(args) : doc
      },
    ],
    afterDelete: [auditDelete],
  },
  fields: [
    ...twoStepFields,
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'reviewer',
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
      options: [
        { label: 'Admin: everything', value: 'admin' },
        { label: 'Editor: write and publish', value: 'editor' },
        { label: 'Reviewer: reader submissions only', value: 'reviewer' },
      ],
    },
  ],
}
