import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

async function record(req: PayloadRequest, action: string, collection: string, doc: Record<string, unknown>) {
  await req.payload.create({
    collection: 'audit-log',
    req,
    overrideAccess: true,
    data: {
      action,
      target: collection,
      targetId: String(doc.id),
      user: req.user?.id,
    },
  })
}

/** Records who created, changed or published a document. Autosaves are skipped. */
export const auditChange: CollectionAfterChangeHook = async ({ collection, doc, previousDoc, operation, req }) => {
  if (req.query?.autosave === 'true') return doc
  let action: string = operation
  if (doc._status === 'published' && previousDoc?._status !== 'published') action = 'publish'
  else if (previousDoc?._status === 'published' && doc._status === 'draft') action = 'unpublish or draft'
  else if (doc.status && previousDoc?.status && doc.status !== previousDoc.status) action = `status: ${doc.status}`
  await record(req, action, collection.slug, doc)
  return doc
}

export const auditDelete: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  await record(req, 'delete', collection.slug, doc)
  return doc
}
