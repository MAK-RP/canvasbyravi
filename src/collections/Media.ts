import type { CollectionConfig } from 'payload'
import { isEditor } from '@/access'
import { auditDelete } from '@/hooks/audit'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: { group: 'Content', description: 'Every image here is public. Do not upload private documents.' },
  access: { create: isEditor, read: () => true, update: isEditor, delete: isEditor },
  hooks: { afterDelete: [auditDelete] },
  upload: {
    staticDir: 'media',
    // SVG is left out on purpose, because it can carry scripts.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    resizeOptions: { width: 2400, withoutEnlargement: true },
    imageSizes: [
      { name: 'card', width: 800, formatOptions: { format: 'webp', options: { quality: 78 } } },
      { name: 'share', width: 1200, height: 630, formatOptions: { format: 'jpeg', options: { quality: 82 } } },
    ],
    adminThumbnail: 'card',
  },
  fields: [
    {
      name: 'alt',
      label: 'Describe the image',
      type: 'text',
      required: true,
      admin: { description: 'Read aloud to people who cannot see it, and used by search engines.' },
    },
    { name: 'credit', type: 'text' },
  ],
}
