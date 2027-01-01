import type { Field } from 'payload'
import { TOPICS } from '@/lib/content/topics'

export const topicField: Field = {
  name: 'topic',
  type: 'select',
  required: true,
  index: true,
  options: TOPICS.map((t) => ({ label: t.name, value: t.slug })),
}

export const localeField: Field = {
  name: 'locale',
  label: 'Language',
  type: 'select',
  required: true,
  defaultValue: 'en',
  index: true,
  options: [
    { label: 'English', value: 'en' },
    { label: 'Hindi', value: 'hi' },
  ],
  admin: { position: 'sidebar' },
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const slugify = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '')

/** The last part of the web address. Filled from the title when left empty. */
export const slugField = (from: string): Field => ({
  name: 'slug',
  label: 'Web address',
  type: 'text',
  index: true,
  required: true,
  admin: {
    position: 'sidebar',
    description: 'Small letters, numbers and hyphens. Hindi titles need one typed in English letters.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => (typeof value === 'string' && value ? value : slugify(String(data?.[from] ?? '')) || undefined),
    ],
  },
  validate: (value: unknown) =>
    (typeof value === 'string' && SLUG.test(value)) || 'Type a web address using small letters, numbers and hyphens.',
})
