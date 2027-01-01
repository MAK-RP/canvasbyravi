/** Where the site lives. Until there is a domain, this is the Vercel address. */
export const siteUrl = (): string => {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return explicit.replace(/\/$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL && process.env.VERCEL_ENV === 'production')
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

/**
 * On the live site the public forms stay closed until both email and the spam check are set up,
 * because without them anyone could fill the database or have us email strangers.
 */
export const formsOpen = (): boolean =>
  process.env.NODE_ENV !== 'production' || Boolean(process.env.RESEND_API_KEY && process.env.TURNSTILE_SECRET_KEY)
