import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

/** One cache tag for all public content. The site is small, so precision buys nothing. */
export const CONTENT_TAG = 'content'

async function refresh() {
  try {
    const { revalidateTag } = await import('next/cache')
    revalidateTag(CONTENT_TAG, { expire: 0 })
  } catch {
    // Scripts and tests run outside Next.js, where there is no cache to refresh.
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc }) => {
  const affectsPublic = !('_status' in doc) || doc._status === 'published' || previousDoc?._status === 'published'
  if (affectsPublic) await refresh()
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc }) => {
  await refresh()
  return doc
}
