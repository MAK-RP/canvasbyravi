/** Runs against the empty Postgres database in TEST_DATABASE_URL. Its "cms" schema is wiped first. */
import { execFileSync } from 'node:child_process'
import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const url = process.env.TEST_DATABASE_URL
if (!url || !/^postgres(ql)?:\/\/[^/]*@?(127\.0\.0\.1|localhost)[:/]/.test(url)) {
  throw new Error('Set TEST_DATABASE_URL to a throwaway database on this computer.')
}
process.env.DATABASE_URL = url
process.env.PAYLOAD_SECRET = 'test-secret-test-secret-test-secret'

const { plainTextToLexical, renderBody } = await import('@/lib/server/lexical')
const { receive, confirm } = await import('@/lib/server/intake')
const { toArticle } = await import('@/lib/server/mappers')
const { parseYouTubeId } = await import('@/lib/youtube')

let payload: Payload
let sent: { to: string; text: string; subject: string }[] = []
const users: Record<string, any> = {}
const as = (role: string) => ({ overrideAccess: false as const, user: { ...users[role], collection: 'users' } })
const anon = { overrideAccess: false as const }

beforeAll(async () => {
  const { Client } = (await import('pg')).default
  const db = new Client(url)
  await db.connect()
  await db.query('drop schema if exists cms cascade')
  await db.end()
  // The same command a deploy runs.
  execFileSync('npx', ['payload', 'migrate'], { env: process.env, stdio: 'pipe' })
  const { getPayload } = await import('payload')
  const config = (await import('@payload-config')).default
  payload = await getPayload({ config })
  payload.sendEmail = vi.fn(async (m: any) => void sent.push(m)) as never
  // The first account becomes an admin even when it asks for less.
  for (const role of ['admin', 'editor', 'reviewer'])
    users[role] = await payload.create({
      collection: 'users',
      data: { name: role, email: `${role}@example.com`, password: 'correct horse battery', role: role === 'admin' ? 'reviewer' : (role as never) },
    })
})
afterAll(async () => payload?.destroy())

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')
const form = (over = {}) => ({
  name: 'Asha', email: 'Asha@Example.com', topic: 'learning-personal-growth', locale: 'en', title: 'A lesson from my mother',
  body: `${words(210)}\n\n<script>alert(1)</script>`, original: true, consent: true, ...over,
})
const post = (kind: 'submissions' | 'newsletter', body: unknown, ip = '1.1.1.1', type = 'application/json') =>
  receive(kind, new Request('http://x/forms', { method: 'POST', headers: { 'content-type': type, 'x-real-ip': ip }, body: JSON.stringify(body) }), async () => payload)
const tokenFrom = (text: string) => text.match(/token=([\w-]+)/)![1]!

const article = async (over = {}) => {
  const author = await payload.create({ collection: 'authors', data: { name: 'Ravi', kind: 'ravi' } })
  return { title: 'Hello world', summary: 'S', body: plainTextToLexical('Hi') as never, topic: 'learning-personal-growth' as const, locale: 'en' as const, slug: '', author: author.id, ...over }
}

describe('accounts', () => {
  it('makes the first account an admin', () => expect(users.admin.role).toBe('admin'))
  it('does not let a reviewer promote themselves', async () => {
    const doc = await payload.update({ collection: 'users', id: users.reviewer.id, data: { role: 'admin' }, ...as('reviewer') })
    expect(doc.role).toBe('reviewer')
  })
  it('hides users, submissions, subscribers and the log from the public', async () => {
    for (const collection of ['users', 'submissions', 'subscribers', 'audit-log', 'authors'] as const)
      await expect(payload.find({ collection, ...anon })).rejects.toThrow()
  })
  it('refuses the public submissions API', async () => {
    await expect(payload.create({ collection: 'submissions', data: {} as never, ...anon })).rejects.toThrow()
  })
})

describe('articles', () => {
  it('shows visitors published articles only', async () => {
    const doc = await payload.create({ collection: 'articles', data: { ...(await article()), _status: 'draft' }, draft: true, ...as('editor') })
    const visible = async () => (await payload.find({ collection: 'articles', where: { id: { equals: doc.id } }, ...anon })).totalDocs
    expect(await visible()).toBe(0)
    const done = await payload.update({ collection: 'articles', id: doc.id, data: { _status: 'published' }, ...as('editor') })
    expect(await visible()).toBe(1)
    expect(done.slug).toBe('hello-world')
    expect(done.publishedAt).toBeTruthy()
  })
  it('keeps visitors out of a newer draft of a published article', async () => {
    const doc = await payload.create({ collection: 'articles', data: { ...(await article({ slug: 'two-versions' })), _status: 'published' } })
    await payload.update({ collection: 'articles', id: doc.id, draft: true, data: { title: 'Secret rewrite' } })
    for (const draft of [false, true]) {
      const { docs } = await payload.find({ collection: 'articles', draft, where: { id: { equals: doc.id } }, ...anon })
      expect(docs.map((d) => d.title)).not.toContain('Secret rewrite')
    }
  })
  it('stops reviewers from publishing', async () => {
    await expect(payload.create({ collection: 'articles', data: await article({ slug: 'r' }), ...as('reviewer') })).rejects.toThrow()
  })
  it('needs the share market check before publishing', async () => {
    const data = await article({ slug: 'markets-one', topic: 'finance-investing' })
    await expect(payload.create({ collection: 'articles', data: { ...data, _status: 'published' } })).rejects.toThrow(/share market check/)
    const doc = await payload.create({ collection: 'articles', data: { ...data, _status: 'draft' }, draft: true })
    await expect(payload.update({ collection: 'articles', id: doc.id, data: { _status: 'published' } })).rejects.toThrow(/share market check/)
    await payload.update({ collection: 'articles', id: doc.id, data: { _status: 'published', marketCheck: { oldPrices: true, noAdvice: true } } })
  })
  it('allows one address per language', async () => {
    const data = await article({ slug: 'same' })
    await payload.create({ collection: 'articles', data: { ...data, _status: 'published' } })
    await payload.create({ collection: 'articles', data: { ...data, locale: 'hi', _status: 'published' } })
    await expect(payload.create({ collection: 'articles', data: { ...data, _status: 'published' } })).rejects.toThrow()
  })
  it('publishes on schedule', async () => {
    const doc = await payload.create({ collection: 'articles', data: { ...(await article({ slug: 'later' })), _status: 'draft' }, draft: true })
    await payload.jobs.queue({
      task: 'schedulePublish', waitUntil: new Date(Date.now() - 1000),
      input: { type: 'publish', doc: { relationTo: 'articles', value: doc.id }, user: { relationTo: 'users', value: users.editor.id } } as never,
    })
    await payload.jobs.run()
    expect((await payload.findByID({ collection: 'articles', id: doc.id }))._status).toBe('published')
  })
})

describe('rendering', () => {
  it('escapes text, drops script links and gives every h2 its own id', () => {
    const text = (t: string) => ({ type: 'text', text: t, format: 0, version: 1 })
    const h = (t: string) => ({ type: 'heading', tag: 'h2', version: 1, children: [text(t)] })
    const { html, headings } = renderBody({
      root: { type: 'root', version: 1, children: [
        h('Money & you'), h('Money & you'), h('पैसा और आप'),
        { type: 'paragraph', version: 1, children: [text('<img src=x onerror=alert(1)>'), { type: 'link', version: 3, fields: { url: 'javascript:alert(1)', linkType: 'custom' }, children: [text('x')] }] },
      ] },
    })
    expect(headings.map((x) => x.id)).toEqual(['money-you', 'money-you-2', 'पैसा-और-आप'])
    expect(html).not.toContain('<img')
    expect(html).not.toContain('javascript:')
  })
  it('matches the shape the pages expect', async () => {
    const { docs } = await payload.find({ collection: 'articles', where: { slug: { equals: 'hello-world' } } })
    expect(toArticle(docs[0]!, { name: 'Ravi', kind: 'ravi' } as never)).toMatchObject({ slug: 'hello-world', author: { kind: 'ravi' }, html: '<p>Hi</p>', readingMinutes: 1 })
  })
  it('reads YouTube links', () => {
    const id = 'dQw4w9WgXcQ'
    for (const link of [id, `https://youtu.be/${id}?si=x`, `https://www.youtube.com/watch?v=${id}&t=3`, `https://youtube.com/shorts/${id}`])
      expect(parseYouTubeId(link)).toBe(id)
    for (const link of ['', 'https://evil.com/watch?v=' + id, 'https://youtube.com/@caRaviPant']) expect(parseYouTubeId(link)).toBeNull()
  })
})

describe('reader submissions', () => {
  it('goes from form to draft, and never to the live site by itself', async () => {
    sent = []
    expect((await post('submissions', form())).result).toEqual({ ok: true })
    const find = async () => (await payload.find({ collection: 'submissions', where: { email: { equals: 'asha@example.com' } } })).docs[0]!
    let doc = await find()
    expect(doc.status).toBe('unconfirmed')
    expect(JSON.stringify(doc)).not.toContain('1.1.1.1')
    await expect(payload.update({ collection: 'submissions', id: doc.id, data: { status: 'approved' }, ...as('reviewer') })).rejects.toThrow(/confirms/)

    const token = tokenFrom(sent[0]!.text)
    expect(await confirm('submissions', token, payload)).toBe(true)
    expect(await confirm('submissions', token, payload)).toBe(false)

    await payload.update({ collection: 'submissions', id: doc.id, data: { status: 'approved' }, ...as('reviewer') })
    doc = await find()
    const draft = doc.article as any
    expect(draft._status).toBe('draft')
    expect((await payload.find({ collection: 'articles', where: { id: { equals: draft.id } }, ...anon })).totalDocs).toBe(0)
    expect(renderBody(draft.body).html).toContain('&lt;script&gt;')
    expect(sent[1]!.subject).toContain('accepted')

    await payload.update({ collection: 'submissions', id: doc.id, data: { message: 'x' }, ...as('reviewer') })
    expect(sent).toHaveLength(2)
  })
  it('accepts a Hindi title', async () => {
    sent = []
    await post('submissions', form({ email: 'h@example.com', title: 'मेरी माँ की सीख', locale: 'hi' }), '2.2.2.2')
    await confirm('submissions', tokenFrom(sent[0]!.text), payload)
    const { docs } = await payload.find({ collection: 'submissions', where: { email: { equals: 'h@example.com' } } })
    const done = await payload.update({ collection: 'submissions', id: docs[0]!.id, data: { status: 'approved' }, ...as('editor') })
    expect((done.article as any).slug).toBe(String(docs[0]!.id))
  })
  it('turns away bad input, other content types, bots and floods', async () => {
    expect((await post('submissions', form({ title: 'x' }), '3.3.3.3')).status).toBe(422)
    expect((await post('submissions', form(), '3.3.3.3', 'text/plain')).status).toBe(415)
    expect((await post('submissions', form({ website: 'spam', email: 'bot@example.com' }), '3.3.3.3')).result).toEqual({ ok: true })
    expect((await payload.count({ collection: 'submissions', where: { email: { equals: 'bot@example.com' } } })).totalDocs).toBe(0)
    const answers = []
    for (let i = 0; i < 6; i++) answers.push((await post('submissions', form({ email: `f${i}@example.com` }), '4.4.4.4')).status)
    expect(answers).toEqual([200, 200, 200, 200, 200, 429])
  })
  it('stays closed on the live site until email and the spam check exist', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect((await post('submissions', form())).result).toEqual({ ok: false, code: 'not_open' })
    vi.unstubAllEnvs()
  })
})

describe('newsletter', () => {
  it('needs a confirmation and never reveals who is on the list', async () => {
    sent = []
    const body = { email: 'n@example.com', consent: true }
    expect((await post('newsletter', body, '5.5.5.5')).result).toEqual({ ok: true })
    expect((await post('newsletter', body, '5.5.5.5')).result).toEqual({ ok: true })
    expect(sent).toHaveLength(1)
    await confirm('newsletter', tokenFrom(sent[0]!.text), payload)
    const { docs } = await payload.find({ collection: 'subscribers', where: { email: { equals: 'n@example.com' } } })
    expect(docs[0]!.status).toBe('subscribed')
  })
})

it('keeps an activity log', async () => {
  const { docs } = await payload.find({ collection: 'audit-log', pagination: false })
  expect(docs.map((d) => d.action)).toEqual(expect.arrayContaining(['publish', 'status: approved']))
})

describe('two-step login', () => {
  const login = async (password: string, code?: string) => {
    const { createLocalReq } = await import('payload')
    const req = await createLocalReq({}, payload)
    req.data = { code }
    return payload.login({ collection: 'users', data: { email: 'editor@example.com', password }, req })
  }
  const right = 'correct horse battery'

  it('asks for a code only once it is on, and takes each code once', async () => {
    const { Secret, TOTP } = await import('otpauth')
    expect((await login(right)).token).toBeTruthy()
    const secret = new Secret({ size: 20 })
    await payload.db.updateOne({ collection: 'users', id: users.editor.id, data: { twoStepOn: true, twoStepSecret: payload.encrypt(secret.base32) } })
    const code = new TOTP({ secret }).generate()
    await expect(login(right)).rejects.toThrow()
    await expect(login('wrong password', code)).rejects.toThrow()
    expect((await login(right, code)).token).toBeTruthy()
    await expect(login(right, code)).rejects.toThrow()
  })
  it('keeps the secret out of every answer, and out of reach of edits', async () => {
    const doc = await payload.update({ collection: 'users', id: users.editor.id, data: { twoStepOn: false, twoStepSecret: 'x' }, ...as('editor') })
    expect(doc.twoStepOn).toBe(true)
    expect(JSON.stringify(doc)).not.toMatch(/twoStep(Secret|Recovery|Pending)/)
  })
})
