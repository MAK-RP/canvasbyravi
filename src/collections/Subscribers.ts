import type { CollectionConfig } from 'payload'
import { isAdmin, nobody } from '@/access'
import { auditDelete } from '@/hooks/audit'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  labels: { singular: 'Newsletter reader', plural: 'Newsletter readers' },
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'status', 'createdAt'], group: 'Readers' },
  access: { create: nobody, read: isAdmin, update: nobody, delete: isAdmin },
  hooks: { afterDelete: [auditDelete] },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'unconfirmed',
      options: [
        { label: 'Email not confirmed', value: 'unconfirmed' },
        { label: 'Subscribed', value: 'subscribed' },
      ],
    },
    { name: 'consentAt', type: 'date', required: true },
    { name: 'tokenHash', type: 'text', index: true, hidden: true },
    { name: 'ipHash', type: 'text', index: true, hidden: true },
  ],
}
