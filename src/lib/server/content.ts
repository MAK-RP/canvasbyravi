import 'server-only'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { CONTENT_TAG } from '@/hooks/revalidate'
import { toArticle, toPolicy, toVideo } from './mappers'
import type { Article, Policy, Video } from '@/lib/content/types'

/**
 * Reads published content for the pages. Access rules apply as they would for any visitor,
 * so a draft cannot leak through here. Results are cached until something is published.
 */
const cached = <T>(key: string, load: () => Promise<T>) => unstable_cache(load, [key], { tags: [CONTENT_TAG] })

const publicRead = { overrideAccess: false, pagination: false } as const

export const loadArticles = cached('articles', async (): Promise<Article[]> => {
  const payload = await getPayload({ config })
  // Access rules hide the author list from visitors, so authors are read separately.
  const [{ docs }, authors] = await Promise.all([
    payload.find({ collection: 'articles', ...publicRead, depth: 1, sort: '-publishedAt' }),
    payload.find({ collection: 'authors', pagination: false, depth: 1, overrideAccess: true }),
  ])
  const byId = new Map(authors.docs.map((a) => [a.id, a]))
  return docs.map((doc) => toArticle(doc, byId.get(typeof doc.author === 'object' ? doc.author.id : doc.author)))
})

export const loadVideos = cached('videos', async (): Promise<Video[]> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'videos', ...publicRead, depth: 0, sort: '-publishedAt' })
  return docs.map(toVideo)
})

export const loadPolicies = cached('policies', async (): Promise<Policy[]> => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'policies', ...publicRead, depth: 0, sort: 'title' })
  return docs.map(toPolicy)
})
