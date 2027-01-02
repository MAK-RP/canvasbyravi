import type { Article as ArticleDoc, Author as AuthorDoc, Policy as PolicyDoc, Video as VideoDoc } from '@/payload-types'
import type { Article, Author, Policy, Video } from '@/lib/content/types'
import { renderBody } from './lexical'

const day = (iso: string) => iso.slice(0, 10)

const toAuthor = (doc?: AuthorDoc): Author => {
  if (!doc) return { name: 'Canvas by Ravi', kind: 'team' }
  const photo = typeof doc.photo === 'object' ? doc.photo?.url : undefined
  return {
    name: doc.name,
    kind: doc.kind,
    ...(doc.bio && { bio: doc.bio }),
    ...(doc.url && { url: doc.url }),
    ...(photo && { photo }),
  }
}

export function toArticle(doc: ArticleDoc, author?: AuthorDoc): Article {
  const { html, headings, readingMinutes } = renderBody(doc.body)
  const publishedAt = doc.publishedAt ?? doc.createdAt
  const cover = typeof doc.cover === 'object' ? doc.cover : null
  return {
    slug: doc.slug,
    locale: doc.locale,
    title: doc.title,
    summary: doc.summary,
    topic: doc.topic,
    // The CMS has no field for this yet.
    type: author?.kind === 'reader' ? 'guest-contributions' : 'articles-analysis',
    author: toAuthor(author),
    publishedAt: day(publishedAt),
    ...(day(doc.updatedAt) > day(publishedAt) && { updatedAt: day(doc.updatedAt) }),
    readingMinutes,
    featured: Boolean(doc.featured),
    sample: Boolean(doc.sample),
    ...(cover?.url &&
      cover.width &&
      cover.height && { cover: { src: cover.url, alt: cover.alt, width: cover.width, height: cover.height } }),
    html,
    headings,
  }
}

export const toVideo = (doc: VideoDoc): Video => ({
  id: String(doc.id),
  title: doc.title,
  youtubeId: doc.youtube,
  topic: doc.topic,
  format: doc.format,
  seconds: doc.seconds,
  featured: Boolean(doc.featured),
  sample: false,
  publishedAt: day(doc.publishedAt),
  ...(doc.description && { description: doc.description }),
})

export function toPolicy(doc: PolicyDoc): Policy {
  const { html, headings } = renderBody(doc.body)
  return { slug: doc.slug, title: doc.title, updatedAt: day(doc.updatedAt), html, headings }
}
