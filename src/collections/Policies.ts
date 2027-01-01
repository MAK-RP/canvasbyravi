import type { CollectionConfig } from 'payload'
import { isAdmin, isStaff, publishedOrStaff } from '@/access'
import { auditChange, auditDelete } from '@/hooks/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { slugField } from './fields'

const slug = slugField('title')

export const Policies: CollectionConfig = {
  slug: 'policies',
  labels: { singular: 'Legal page', plural: 'Legal pages' },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'slug', '_status'], group: 'Admin' },
  access: { create: isAdmin, read: publishedOrStaff, readVersions: isStaff, update: isAdmin, delete: isAdmin },
  versions: { drafts: true, maxPerDoc: 0 },
  hooks: { afterChange: [auditChange, revalidateAfterChange], afterDelete: [auditDelete, revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true },
    { ...slug, unique: true } as typeof slug,
    { name: 'body', type: 'richText', required: true },
  ],
}
