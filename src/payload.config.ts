import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import {
  BoldFeature,
  BlockquoteFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Articles } from './collections/Articles'
import { AuditLog } from './collections/AuditLog'
import { Authors } from './collections/Authors'
import { Media } from './collections/Media'
import { Policies } from './collections/Policies'
import { Submissions } from './collections/Submissions'
import { Subscribers } from './collections/Subscribers'
import { Users } from './collections/Users'
import { Videos } from './collections/Videos'
import { siteUrl } from './lib/server/env'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const production = process.env.NODE_ENV === 'production'

// Without a database the site runs on its sample files, and nobody can sign in, so no secret is needed.
if (production && process.env.DATABASE_URL && (process.env.PAYLOAD_SECRET ?? '').length < 32) {
  throw new Error('Set PAYLOAD_SECRET to at least 32 random characters.')
}

const storage = {
  bucket: process.env.S3_BUCKET ?? '',
  publicUrl: (process.env.S3_PUBLIC_URL ?? '').replace(/\/$/, ''),
}

export default buildConfig({
  serverURL: siteUrl(),
  secret: process.env.PAYLOAD_SECRET ?? 'development-only-secret',
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
    // The default asks gravatar.com for pictures, which shares staff email hashes with it.
    avatar: 'default',
    components: { views: { login: { Component: '/cms/login-page#LoginPage' } } },
    meta: { titleSuffix: ' | Canvas by Ravi' },
  },
  collections: [Articles, Videos, Authors, Media, Submissions, Subscribers, Policies, Users, AuditLog],
  cors: [siteUrl()],
  csrf: [siteUrl()],
  graphQL: { disable: true },
  maxDepth: 3,
  telemetry: false,
  editor: lexicalEditor({
    // No raw HTML and no h1, so article pages can insert the result as it is.
    features: [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
      BoldFeature(),
      ItalicFeature(),
      LinkFeature({ enabledCollections: [] }),
      UnorderedListFeature(),
      OrderedListFeature(),
      BlockquoteFeature(),
      HorizontalRuleFeature(),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  }),
  db: postgresAdapter({
    // Supabase publishes the "public" schema through its own API. Keeping the tables in
    // another schema means this app is the only way in.
    schemaName: 'cms',
    migrationDir: path.resolve(dirname, 'migrations'),
    push: false,
    pool: {
      connectionString: process.env.DATABASE_URL,
      max: 5,
      ...(process.env.DATABASE_CA_CERT && {
        ssl: { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, '\n'), rejectUnauthorized: true },
      }),
    },
  }),
  ...(process.env.RESEND_API_KEY && {
    email: resendAdapter({
      apiKey: process.env.RESEND_API_KEY,
      defaultFromAddress: process.env.EMAIL_FROM ?? 'onboarding@resend.dev',
      defaultFromName: 'Canvas by Ravi',
    }),
  }),
  jobs: {
    // Scheduled publishing. A timer calls /api/payload-jobs/run with this secret.
    access: {
      run: ({ req }) => {
        const secret = process.env.CRON_SECRET
        return Boolean(secret) && req.headers.get('authorization') === `Bearer ${secret}`
      },
    },
  },
  plugins: [
    s3Storage({
      enabled: Boolean(storage.bucket),
      // Keeps the database the same with and without cloud storage.
      alwaysInsertFields: true,
      bucket: storage.bucket,
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename }) => `${storage.publicUrl}/${encodeURIComponent(filename)}`,
        },
      },
      clientUploads: true,
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION,
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
        },
      },
    }),
  ],
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
