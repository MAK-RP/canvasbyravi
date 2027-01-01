import { createHash, randomBytes } from 'node:crypto'
import { Secret, TOTP } from 'otpauth'
import {
  APIError,
  type CollectionAfterLoginHook,
  type CollectionBeforeLoginHook,
  type CollectionBeforeOperationHook,
  type Endpoint,
  type Field,
  type Payload,
  type PayloadRequest,
} from 'payload'
import { renderSVG } from 'uqr'

/**
 * Two-step login: a six digit code from an authenticator app, after the password.
 *
 * The code is checked together with the password, and a wrong one is answered and counted exactly like
 * a wrong password. Nobody can tell which of the two was wrong, or who has two-step login turned on.
 */

const PERIOD = 30
const hidden = { hidden: true, access: { create: () => false, read: () => false, update: () => false } }

export const twoStepFields: Field[] = [
  {
    name: 'twoStepOn',
    type: 'checkbox',
    defaultValue: false,
    access: { create: () => false, update: () => false },
    admin: { components: { Field: '/cms/two-step-field#TwoStepField' }, condition: (data) => Boolean(data?.id) },
  },
  /** Encrypted with PAYLOAD_SECRET. */
  { name: 'twoStepSecret', type: 'text', ...hidden },
  /** Waiting for its first correct code. */
  { name: 'twoStepPending', type: 'text', ...hidden },
  /** The time slot of the last code used, so that a code works once. */
  { name: 'twoStepLastSlot', type: 'number', ...hidden },
  /** Hashes of the unused recovery codes. */
  { name: 'twoStepRecovery', type: 'json', ...hidden },
]

interface Stored {
  id: number | string
  email: string
  twoStepOn?: boolean | null
  twoStepSecret?: string | null
  twoStepPending?: string | null
  twoStepLastSlot?: number | null
  twoStepRecovery?: string[] | null
}

const totp = (secret: string, email = '') =>
  new TOTP({ issuer: 'Canvas by Ravi', label: email, secret: Secret.fromBase32(secret), period: PERIOD })

const clean = (code: unknown) => (typeof code === 'string' ? code.replace(/[\s-]/g, '').toLowerCase() : '')
const hash = (text: string) => createHash('sha256').update(text).digest('hex')

/** What to save if the code is right, or null if it is wrong or was used before. */
function check(payload: Payload, user: Stored, input: unknown): Partial<Stored> | null {
  const code = clean(input)
  if (!user.twoStepSecret) return null
  if (/^\d{6}$/.test(code)) {
    const now = Date.now()
    const delta = totp(payload.decrypt(user.twoStepSecret)).validate({ token: code, window: 1, timestamp: now })
    if (delta === null) return null
    const slot = Math.floor(now / 1000 / PERIOD) + delta
    return slot > (user.twoStepLastSlot ?? 0) ? { twoStepLastSlot: slot } : null
  }
  const recovery = user.twoStepRecovery ?? []
  const used = hash(code)
  return recovery.includes(used) ? { twoStepRecovery: recovery.filter((h) => h !== used) } : null
}

const find = (payload: Payload, where: Record<string, unknown>, req?: PayloadRequest) =>
  payload.db.findOne<never>({ collection: 'users', where: where as never, req }) as unknown as Promise<Stored | null>

const save = (payload: Payload, id: Stored['id'], data: Partial<Stored>, req?: PayloadRequest) =>
  payload.db.updateOne({ collection: 'users', id, data, req, returning: false })

export const checkCodeWithPassword: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== 'login') return args
  const { data } = args as { data?: { email?: unknown; password?: unknown } }
  if (typeof data?.email !== 'string' || typeof data.password !== 'string' || !data.password.trim()) return args
  const user = await find(req.payload, { email: { equals: data.email.toLowerCase().trim() } })
  if (!user?.twoStepOn || check(req.payload, user, req.data?.code)) return args
  // A password that cannot be right sends this down Payload's own path for failed logins and lockouts.
  return { ...args, data: { ...data, password: randomBytes(32).toString('hex') } }
}

const isReset = (req: PayloadRequest) => Boolean(req.pathname?.endsWith('/reset-password'))

/** Runs after the password was right, inside the login's own transaction. */
export const spendCode: CollectionBeforeLoginHook = async ({ req, user }) => {
  const stored = await find(req.payload, { id: { equals: user.id } }, req)
  if (!stored?.twoStepOn || isReset(req)) return user
  const change = check(req.payload, stored, req.data?.code)
  if (!change) throw new APIError('The email, password or code is wrong.', 401, undefined, true)
  await save(req.payload, stored.id, change, req)
  return user
}

/** A password reset by email must not skip the code, so it ends the session that Payload opens. */
export const noLoginByReset: CollectionAfterLoginHook = async ({ req, user }) => {
  if (!isReset(req)) return user
  const stored = await find(req.payload, { id: { equals: user.id } }, req)
  if (stored?.twoStepOn) await req.payload.db.updateOne({ collection: 'users', id: user.id, data: { sessions: [] }, req, returning: false })
  return user
}

const self = async (req: PayloadRequest): Promise<Stored> => {
  if (!req.user) throw new APIError('Sign in first.', 401, undefined, true)
  await (req as { json?: () => Promise<unknown> }).json?.().then(
    (data) => (req.data = data as never),
    () => {},
  )
  return (await find(req.payload, { id: { equals: req.user.id } }))!
}

const log = (req: PayloadRequest, action: string, targetId: Stored['id']) =>
  req.payload.create({ collection: 'audit-log', data: { action, target: 'users', targetId: String(targetId), user: req.user!.id as never } })

const wrongCode = () => new APIError('That code is not right. Wait for the next one and try again.', 400, undefined, true)

export const twoStepEndpoints: Endpoint[] = [
  {
    path: '/two-step/start',
    method: 'post',
    handler: async (req) => {
      const user = await self(req)
      if (user.twoStepOn) throw new APIError('Two-step login is already on.', 400, undefined, true)
      const secret = new Secret({ size: 20 }).base32
      await save(req.payload, user.id, { twoStepPending: req.payload.encrypt(secret) })
      return Response.json({ secret, qr: renderSVG(totp(secret, user.email).toString()) }, { headers: { 'cache-control': 'no-store' } })
    },
  },
  {
    path: '/two-step/confirm',
    method: 'post',
    handler: async (req) => {
      const user = await self(req)
      if (user.twoStepOn || !user.twoStepPending) throw new APIError('Start again.', 400, undefined, true)
      const used = check(req.payload, { ...user, twoStepSecret: user.twoStepPending, twoStepLastSlot: 0, twoStepRecovery: [] }, req.data?.code)
      if (!used) throw wrongCode()
      const codes = Array.from({ length: 8 }, () => randomBytes(8).toString('hex'))
      await save(req.payload, user.id, {
        ...used,
        twoStepOn: true,
        twoStepSecret: user.twoStepPending,
        twoStepPending: null,
        twoStepRecovery: codes.map(hash),
      })
      await log(req, 'two-step login on', user.id)
      return Response.json({ recovery: codes.map((c) => c.match(/.{4}/g)!.join('-')) }, { headers: { 'cache-control': 'no-store' } })
    },
  },
  {
    /** People turn their own off with a code. An admin can turn off someone else's, for a lost phone. */
    path: '/two-step/off',
    method: 'post',
    handler: async (req) => {
      const user = await self(req)
      const id = req.data?.id ?? user.id
      const own = String(id) === String(user.id)
      if (own ? !check(req.payload, user, req.data?.code) : !(req.user!.role === 'admin' && user.twoStepOn)) {
        throw own ? wrongCode() : new APIError('Only an admin with two-step login can do this.', 403, undefined, true)
      }
      const target = own ? user : await find(req.payload, { id: { equals: id } })
      if (!target) throw new APIError('No such person.', 404, undefined, true)
      const off = { twoStepOn: false, twoStepSecret: null, twoStepPending: null, twoStepLastSlot: null, twoStepRecovery: null }
      await save(req.payload, target.id, off)
      await log(req, 'two-step login off', target.id)
      return Response.json({ ok: true })
    },
  },
]
