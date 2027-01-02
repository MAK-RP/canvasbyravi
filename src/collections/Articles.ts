import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'
import { isEditor, isStaff, publishedOrStaff } from '@/access'
import { auditChange, auditDelete } from '@/hooks/audit'
import { revalidateAfterChange, revalidateAfterDelete } from '@/hooks/revalidate'
import { localeField, slugField, topicField } from './fields'

const needsMarketCheck = (doc: Record<string, unknown>) => doc.topic === 'finance-investing' || doc.mentionsSecurities === true

/** Runs for a click on Publish and for scheduled publishing alike. */
export const checkBeforePublish: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const doc = { ...originalDoc, ...data }
  if (data._status !== 'published') return data
  if (needsMarketCheck(doc)) {
    const check = { ...originalDoc?.marketCheck, ...data.marketCheck }
    if (!check.oldPrices || !check.noAdvice) {
      throw new APIError('Tick both boxes in the share market check before publishing this article.', 400, undefined, true)
    }
  }
  if (!data.publishedAt && !originalDoc?.publishedAt) data.publishedAt = new Date().toISOString()
  return data
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'topic', 'locale', '_status', 'publishedAt'],
    group: 'Content',
  },
  defaultSort: '-publishedAt',
  access: {
    create: isEditor,
    read: publishedOrStaff,
    readVersions: isStaff,
    update: isEditor,
    delete: isEditor,
  },
  versions: { drafts: { autosave: { interval: 2000 }, schedulePublish: true }, maxPerDoc: 50 },
  // The same web address can exist once in each language.
  indexes: [{ fields: ['slug', 'locale'], unique: true }],
  hooks: {
    beforeChange: [checkBeforePublish],
    afterChange: [auditChange, revalidateAfterChange],
    afterDelete: [auditDelete, revalidateAfterDelete],
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 110 },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      maxLength: 160,
      admin: { description: 'Up to 160 characters. Also shown in Google results.' },
    },
    { name: 'body', type: 'richText', required: true },
    topicField,
    { name: 'author', type: 'relationship', relationTo: 'authors', required: true },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    {
      name: 'mentionsSecurities',
      label: 'This article mentions shares, funds or market prices',
      type: 'checkbox',
      defaultValue: false,
      admin: { condition: (data) => data.topic !== 'finance-investing' },
    },
    {
      name: 'marketCheck',
      label: 'Share market check',
      type: 'group',
      admin: { condition: (data) => needsMarketCheck(data) },
      fields: [
        { name: 'oldPrices', label: 'Every market price in it is at least 30 days old', type: 'checkbox' },
        { name: 'noAdvice', label: 'It does not advise anyone to buy, sell or hold anything', type: 'checkbox' },
      ],
    },
    slugField('title'),
    localeField,
    {
      name: 'translationOf',
      label: 'Translation of',
      type: 'relationship',
      relationTo: 'articles',
      admin: { position: 'sidebar', description: 'Link the Hindi and English versions of one article.' },
    },
    { name: 'publishedAt', type: 'date', index: true, admin: { position: 'sidebar' } },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      name: 'sample',
      label: 'Sample writing',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Shows a "sample" label on the site.' },
    },
  ],
}
