import type { SerializedEditorState } from 'lexical'
import {
  convertLexicalToHTML,
  type HTMLConvertersFunction,
} from '@payloadcms/richtext-lexical/html'
import type { Heading } from '@/lib/content/types'

const block = { direction: null, format: '' as const, indent: 0, version: 1 }

/** Turns what a reader typed into paragraphs. Nothing in it is ever treated as HTML. */
export function plainTextToLexical(text: string) {
  const paragraphs = text.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean)
  return {
    root: {
      ...block,
      type: 'root',
      children: paragraphs.map((p) => ({
        ...block,
        type: 'paragraph',
        textFormat: 0,
        children: p.split(/\r?\n/).flatMap((line, i) => [
          ...(i ? [{ type: 'linebreak', version: 1 }] : []),
          { type: 'text', text: line, detail: 0, format: 0, mode: 'normal', style: '', version: 1 },
        ]),
      })),
    },
  }
}

type LooseNode = { type?: string; text?: string; children?: LooseNode[] }

const plain = (node: LooseNode): string => node.text ?? (node.children ?? []).map(plain).join(node.type === 'root' ? '\n' : '')

/** Keeps Hindi letters, so Hindi headings get readable ids too. */
const headingId = (text: string) =>
  text.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'section'

export interface RenderedBody {
  html: string
  headings: Heading[]
  text: string
  readingMinutes: number
}

/**
 * Builds HTML from the editor's own document tree. Text and links are escaped by Payload's
 * converters, and the editor has no raw HTML block, so the result is safe to insert.
 */
export function renderBody(body: unknown): RenderedBody {
  const data = body as SerializedEditorState
  const headings: Heading[] = []
  const used = new Set<string>()
  const converters: HTMLConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToHTML }) => {
      // The page title is the only h1.
      const tag = node.tag === 'h1' ? 'h2' : node.tag
      const inner = nodesToHTML({ nodes: node.children }).join('')
      if (tag !== 'h2') return `<${tag}>${inner}</${tag}>`
      const text = plain(node as unknown as LooseNode).trim()
      const base = headingId(text)
      let id = base
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`
      used.add(id)
      headings.push({ id, text })
      return `<h2 id="${id}">${inner}</h2>`
    },
  })
  const html = convertLexicalToHTML({ data, converters, disableContainer: true })
  const text = plain(data.root as unknown as LooseNode)
  const words = text.split(/\s+/).filter(Boolean).length
  return { html, headings, text, readingMinutes: Math.max(1, Math.round(words / 200)) }
}
