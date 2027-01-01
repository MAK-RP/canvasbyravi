import { createHash, createHmac, randomBytes } from 'node:crypto'
import type { CollectionSlug, Payload } from 'payload'
import { fieldErrors, newsletterSchema, submissionSchema, type FormResult } from '@/lib/forms'
import { confirmNewsletterEmail, confirmSubmissionEmail } from './emails'
import { formsOpen } from './env'

const HOUR = 60 * 60 * 1000
export const CONFIRM_DAYS = 7
const MAX_BYTES = 200_000

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

/** A keyed hash, so the database never holds a visitor's IP address. */
const hashIp = (ip: string) => createHmac('sha256', process.env.PAYLOAD_SECRET ?? '').update(ip).digest('hex').slice(0, 32)

/** Vercel sets these headers itself and drops any a visitor sends. */
const clientIp = (headers: Headers) =>
  headers.get('x-vercel-forwarded-for') ?? headers.get('x-real-ip') ?? headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'

async function passedSpamCheck(token: unknown, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return process.env.NODE_ENV !== 'production'
  if (typeof token !== 'string' || !token) return false
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret, response: token, remoteip: ip }),
    signal: AbortSignal.timeout(5000),
  })
  return ((await res.json()) as { success?: boolean }).success === true
}

const recentCount = async (payload: Payload, collection: CollectionSlug, field: string, value: string, hours: number) => {
  const { totalDocs } = await payload.count({
    collection,
    overrideAccess: true,
    where: { [field]: { equals: value }, createdAt: { greater_than: new Date(Date.now() - hours * HOUR).toISOString() } },
  })
  return totalDocs
}

interface Reply {
  status: number
  result: FormResult
}
const OK: Reply = { status: 200, result: { ok: true } }
const fail = (status: number, code: 'not_open' | 'rate_limited' | 'error'): Reply => ({ status, result: { ok: false, code } })
const invalid = (fields: Record<string, string>): Reply => ({ status: 422, result: { ok: false, code: 'invalid', fields } })

type Form = 'submissions' | 'newsletter'

export async function receive(form: Form, request: Request, getPayload: () => Promise<Payload>): Promise<Reply> {
  if (!formsOpen()) return fail(503, 'not_open')
  // Browsers cannot send JSON to another site without permission, which we never give.
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail(415, 'error')
  let input: Record<string, unknown>
  try {
    const raw = await request.text()
    if (raw.length > MAX_BYTES) return fail(413, 'error')
    input = JSON.parse(raw)
    if (!input || typeof input !== 'object') return fail(400, 'error')
  } catch {
    return fail(400, 'error')
  }
  // A filled-in hidden field means a bot. Say yes and keep nothing.
  if (input.website) return OK

  const ip = clientIp(request.headers)
  try {
    return form === 'submissions' ? await submit(input, ip, await getPayload()) : await subscribe(input, ip, await getPayload())
  } catch (err) {
    ;(await getPayload()).logger.error({ err, form }, 'A public form failed')
    return fail(500, 'error')
  }
}

async function submit(input: Record<string, unknown>, ip: string, payload: Payload): Promise<Reply> {
  const parsed = submissionSchema.safeParse(input)
  if (!parsed.success) return invalid(fieldErrors(parsed.error))
  if (!(await passedSpamCheck(input.turnstileToken, ip))) return invalid({ turnstile: 'The spam check did not pass. Please try again.' })
  const { name, topic, locale, title, body } = parsed.data
  const email = parsed.data.email.toLowerCase()
  const ipHash = hashIp(ip)
  const tooMany =
    (await recentCount(payload, 'submissions', 'ipHash', ipHash, 1)) >= 5 ||
    (await recentCount(payload, 'submissions', 'email', email, 24)) >= 3
  if (tooMany) return fail(429, 'rate_limited')

  await forgetUnconfirmed(payload)
  const token = randomBytes(32).toString('base64url')
  const doc = await payload.create({
    collection: 'submissions',
    overrideAccess: true,
    data: { name, email, topic, locale, title, body, status: 'unconfirmed', consentAt: new Date().toISOString(), tokenHash: hashToken(token), ipHash },
  })
  try {
    await payload.sendEmail({ to: email, ...confirmSubmissionEmail(token) })
  } catch (err) {
    // Without the email the reader can never confirm, so let them try again cleanly.
    await payload.delete({ collection: 'submissions', id: doc.id, overrideAccess: true })
    throw err
  }
  return OK
}

async function subscribe(input: Record<string, unknown>, ip: string, payload: Payload): Promise<Reply> {
  const parsed = newsletterSchema.safeParse(input)
  if (!parsed.success) return invalid(fieldErrors(parsed.error))
  if (!(await passedSpamCheck(input.turnstileToken, ip))) return invalid({ turnstile: 'The spam check did not pass. Please try again.' })
  const email = parsed.data.email.toLowerCase()
  const ipHash = hashIp(ip)
  if ((await recentCount(payload, 'subscribers', 'ipHash', ipHash, 1)) >= 5) return fail(429, 'rate_limited')

  await forgetUnconfirmed(payload)
  const { docs } = await payload.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1, overrideAccess: true })
  // The same answer either way, so the form never reveals who is on the list.
  // One confirmation email per address per week also stops us being used to pester someone.
  if (docs.length) return OK
  const token = randomBytes(32).toString('base64url')
  const doc = await payload.create({
    collection: 'subscribers',
    overrideAccess: true,
    data: { email, status: 'unconfirmed', consentAt: new Date().toISOString(), tokenHash: hashToken(token), ipHash },
  })
  try {
    await payload.sendEmail({ to: email, ...confirmNewsletterEmail(token) })
  } catch (err) {
    await payload.delete({ collection: 'subscribers', id: doc.id, overrideAccess: true })
    throw err
  }
  return OK
}

/** Deletes what nobody confirmed in time. Runs whenever a form is used. */
async function forgetUnconfirmed(payload: Payload) {
  const before = new Date(Date.now() - CONFIRM_DAYS * 24 * HOUR).toISOString()
  for (const collection of ['submissions', 'subscribers'] as const) {
    await payload.delete({
      collection,
      overrideAccess: true,
      where: { status: { equals: 'unconfirmed' }, createdAt: { less_than: before } },
    })
  }
}

export async function confirm(form: Form, token: string, payload: Payload): Promise<boolean> {
  if (!/^[\w-]{43}$/.test(token)) return false
  const collection = form === 'submissions' ? 'submissions' : 'subscribers'
  const since = new Date(Date.now() - CONFIRM_DAYS * 24 * HOUR).toISOString()
  const { docs } = await payload.update({
    collection,
    overrideAccess: true,
    where: { tokenHash: { equals: hashToken(token) }, status: { equals: 'unconfirmed' }, createdAt: { greater_than: since } },
    data: { status: form === 'submissions' ? 'in-review' : 'subscribed', tokenHash: null } as never,
  })
  return docs.length === 1
}
