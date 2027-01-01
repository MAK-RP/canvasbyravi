import { APIError, type CollectionAfterChangeHook, type CollectionBeforeChangeHook, type CollectionConfig } from 'payload'
import { isAdmin, isStaff, nobody } from '@/access'
import { auditChange, auditDelete } from '@/hooks/audit'
import { decisionEmail } from '@/lib/server/emails'
import { plainTextToLexical } from '@/lib/server/lexical'
import { localeField, slugify, topicField } from './fields'

/** Approving copies the text into a new draft article. An editor still has to publish it. */
const createDraftOnApproval: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const doc = { ...originalDoc, ...data }
  // A person on the team cannot decide on something the reader has not confirmed yet.
  if (req.user && originalDoc?.status === 'unconfirmed' && doc.status !== 'unconfirmed') {
    throw new APIError('Wait until the reader confirms their email.', 400, undefined, true)
  }
  if (data.status !== 'approved' || doc.article) return data
  const author = await req.payload.create({
    collection: 'authors',
    req,
    overrideAccess: true,
    data: { name: doc.name, kind: 'reader' },
  })
  const article = await req.payload.create({
    collection: 'articles',
    req,
    overrideAccess: true,
    draft: true,
    data: {
      title: doc.title,
      // The id keeps the address unique, and gives Hindi titles one at all.
      slug: [slugify(doc.title), originalDoc.id].filter(Boolean).join('-'),
      summary: '',
      body: plainTextToLexical(doc.body),
      topic: doc.topic,
      locale: doc.locale,
      author: author.id,
      _status: 'draft',
    },
  })
  return { ...data, article: article.id }
}

const DECISIONS = ['approved', 'changes-requested', 'rejected']

const emailDecision: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (operation !== 'update' || doc.status === previousDoc.status || !DECISIONS.includes(doc.status)) return doc
  try {
    await req.payload.sendEmail({ to: doc.email, ...decisionEmail(doc) })
  } catch (err) {
    // The decision stands even when the email does not go out.
    req.payload.logger.error({ err, submission: doc.id }, 'Could not email the decision')
  }
  return doc
}

const fixed = { readOnly: true } as const

export const Submissions: CollectionConfig = {
  slug: 'submissions',
  labels: { singular: 'Reader submission', plural: 'Reader submissions' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'name', 'topic', 'status', 'createdAt'],
    group: 'Readers',
    description: 'Approving makes a draft article. Nothing goes live until an editor publishes that draft.',
  },
  // Readers never reach this through the API. The form handler writes with its own checks.
  access: { create: nobody, read: isStaff, update: isStaff, delete: isAdmin },
  hooks: {
    beforeChange: [createDraftOnApproval],
    afterChange: [auditChange, emailDecision],
    afterDelete: [auditDelete],
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'unconfirmed',
      index: true,
      options: [
        { label: 'Email not confirmed', value: 'unconfirmed' },
        { label: 'Waiting for review', value: 'in-review' },
        { label: 'Changes requested', value: 'changes-requested' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'message',
      label: 'Message to the reader',
      type: 'textarea',
      maxLength: 2000,
      admin: { position: 'sidebar', description: 'Sent with your decision.' },
    },
    { name: 'article', type: 'relationship', relationTo: 'articles', admin: { ...fixed, position: 'sidebar' } },
    { name: 'title', type: 'text', required: true, admin: fixed },
    { name: 'name', type: 'text', required: true, admin: fixed },
    { name: 'email', type: 'email', required: true, index: true, admin: fixed },
    { ...topicField, admin: fixed } as typeof topicField,
    { ...localeField, admin: fixed } as typeof localeField,
    { name: 'body', type: 'textarea', required: true, admin: fixed },
    { name: 'consentAt', label: 'Consent given', type: 'date', required: true, admin: fixed },
    { name: 'tokenHash', type: 'text', index: true, hidden: true },
    { name: 'ipHash', type: 'text', index: true, hidden: true },
  ],
}
