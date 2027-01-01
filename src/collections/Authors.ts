import type { CollectionConfig } from 'payload'
import { isEditor, isStaff } from '@/access'
import { auditChange, auditDelete } from '@/hooks/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'kind'], group: 'Content' },
  // Names reach the public through published articles, so the list itself stays private.
  access: { create: isEditor, read: isStaff, update: isEditor, delete: isEditor },
  hooks: { afterChange: [auditChange, revalidateAfterChange], afterDelete: [auditDelete, revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'team',
      options: [
        { label: 'Ravi', value: 'ravi' },
        { label: 'Team', value: 'team' },
        { label: 'Reader', value: 'reader' },
      ],
    },
    { name: 'bio', type: 'textarea', maxLength: 600 },
    {
      name: 'url',
      label: 'Website or LinkedIn',
      type: 'text',
      validate: (value: unknown) => !value || /^https:\/\/\S+$/.test(String(value)) || 'Start the link with https://',
    },
    { name: 'photo', type: 'upload', relationTo: 'media' },
  ],
}
