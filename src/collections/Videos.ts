import type { CollectionConfig } from 'payload'
import { isEditor, isStaff, publishedOrStaff } from '@/access'
import { auditChange, auditDelete } from '@/hooks/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { parseYouTubeId } from '@/lib/youtube'
import { topicField } from './fields'

export const Videos: CollectionConfig = {
  slug: 'videos',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'format', 'topic', 'featured', '_status'], group: 'Content' },
  defaultSort: '-publishedAt',
  access: { create: isEditor, read: publishedOrStaff, readVersions: isStaff, update: isEditor, delete: isEditor },
  versions: { drafts: true, maxPerDoc: 10 },
  hooks: { afterChange: [auditChange, revalidateAfterChange], afterDelete: [auditDelete, revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 110 },
    {
      name: 'youtube',
      label: 'YouTube link',
      type: 'text',
      required: true,
      admin: { description: 'Paste the link from YouTube. Only the video id is kept.' },
      hooks: { beforeValidate: [({ value }) => parseYouTubeId(String(value ?? '')) ?? value] },
      validate: (value: unknown) => parseYouTubeId(String(value ?? '')) !== null || 'This is not a YouTube video link.',
    },
    topicField,
    {
      name: 'format',
      type: 'select',
      required: true,
      defaultValue: 'long',
      options: [
        { label: 'Short', value: 'short' },
        { label: 'Long', value: 'long' },
      ],
    },
    { name: 'seconds', label: 'Length in seconds', type: 'number', required: true, min: 1 },
    { name: 'description', type: 'textarea', maxLength: 500 },
    { name: 'publishedAt', label: 'Date it went up on YouTube', type: 'date', required: true },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
  ],
}
