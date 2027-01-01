import type { CollectionConfig } from 'payload'
import { isAdmin, nobody } from '@/access'

export const AuditLog: CollectionConfig = {
  slug: 'audit-log',
  labels: { singular: 'Activity', plural: 'Activity log' },
  admin: { useAsTitle: 'action', defaultColumns: ['createdAt', 'user', 'action', 'target', 'targetId'], group: 'Admin' },
  defaultSort: '-createdAt',
  access: { create: nobody, read: isAdmin, update: nobody, delete: nobody },
  fields: [
    { name: 'action', type: 'text', required: true },
    { name: 'target', type: 'text', required: true },
    { name: 'targetId', type: 'text', required: true },
    { name: 'user', type: 'relationship', relationTo: 'users' },
  ],
}
