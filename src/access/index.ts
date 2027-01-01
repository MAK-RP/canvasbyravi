import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor' | 'reviewer'

/** On the live site a role counts only once the person has turned on two-step login. */
const hasRole = (user: unknown, roles: Role[]): boolean => {
  const { role, twoStepOn } = (user ?? {}) as { role?: Role; twoStepOn?: boolean | null }
  if (process.env.NODE_ENV === 'production' && !twoStepOn) return false
  return role !== undefined && roles.includes(role)
}

/** Admins manage people and settings. */
export const isAdmin: Access = ({ req }) => hasRole(req.user, ['admin'])
export const isAdminField: FieldAccess = ({ req }) => hasRole(req.user, ['admin'])

/** Editors and admins write and publish. */
export const isEditor: Access = ({ req }) => hasRole(req.user, ['admin', 'editor'])

/** Anyone on the team, including reviewers, who can only work on reader submissions. */
export const isStaff: Access = ({ req }) => hasRole(req.user, ['admin', 'editor', 'reviewer'])

export const isAdminOrSelf: Access = ({ req, id }) => {
  if (hasRole(req.user, ['admin'])) return true
  if (!req.user) return false
  return id === undefined ? { id: { equals: req.user.id } } : String(id) === String(req.user.id)
}

/** The public sees published documents only. Staff also see drafts. */
export const publishedOrStaff: Access = ({ req }) =>
  hasRole(req.user, ['admin', 'editor', 'reviewer']) ? true : { _status: { equals: 'published' } }

export const nobody: Access = () => false
