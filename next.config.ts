import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const dev = process.env.NODE_ENV === 'development'
const media = process.env.S3_PUBLIC_URL ? new URL(process.env.S3_PUBLIC_URL) : null

/** The public pages. The CMS at /admin needs looser rules, so it is left out here. */
const csp = [
  "default-src 'self'",
  // Next.js puts small inline scripts in static pages, so 'unsafe-inline' stays. See docs/SECURITY.md.
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: https://i.ytimg.com${media ? ` ${media.origin}` : ''}`,
  "font-src 'self'",
  `connect-src 'self'${dev ? ' ws:' : ''}`,
  'frame-src https://www.youtube-nocookie.com https://challenges.cloudflare.com',
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/images/**' }],
    remotePatterns: media ? [{ protocol: 'https', hostname: media.hostname, pathname: `${media.pathname}/**` }] : [],
  },
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      ],
    },
    { source: '/((?!admin|api).*)', headers: [{ key: 'Content-Security-Policy', value: csp }] },
    { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
  ],
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
