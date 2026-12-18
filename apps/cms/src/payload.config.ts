import { postgresAdapter } from '@payloadcms/db-postgres'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { AwardCategories, Documents, Faqs, FormSubmissions, Judges, LegalPages, SponsorshipPackages, TeamMembers } from './collections/content'
import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { globals } from './globals'
import { siteEndpoints } from './site/endpoints'
import { getServerURL, getSiteURL, getWebsiteURL } from './utilities/urls'

// Refuse to start in production with a weak or missing secret (it signs every login).
const secret = process.env.PAYLOAD_SECRET || ''
if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build' && secret.length < 32) {
  throw new Error('PAYLOAD_SECRET must be set to a random string of at least 32 characters.')
}

const storageEnabled = Boolean(process.env.S3_BUCKET)

/** Public URL of a file in the Supabase bucket (the bucket must be public). */
const publicFileURL = (filename: string, prefix?: string) => {
  const base = (process.env.SUPABASE_URL || '').replace(/\/$/, '')
  const key = [prefix, filename].filter((x): x is string => Boolean(x)).map((x) => encodeURIComponent(x)).join('/')
  return `${base}/storage/v1/object/public/${process.env.S3_BUCKET}/${key}`
}

/** Supabase Postgres needs TLS. Its CA certificate can be given to verify the server fully. */
const databaseSSL = process.env.DATABASE_CA_CERT ? { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, '\n'), rejectUnauthorized: true } : undefined

const dirname = path.dirname(fileURLToPath(import.meta.url))

/** Origins allowed to call the API from a browser (the website, previews). */
const allowedOrigins = [
  getServerURL(),
  getSiteURL(),
  getWebsiteURL(),
  ...(process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
].filter(Boolean)

export default buildConfig({
  serverURL: getServerURL().startsWith('http://localhost') ? undefined : getServerURL(),
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' - She & Success Awards CMS' },
    theme: 'light',
    // No Gravatar lookups: staff email addresses are never sent to a third party.
    avatar: 'default',
    components: {
      graphics: { Logo: '/components/Logo#Logo', Icon: '/components/Logo#Icon' },
      beforeDashboard: ['/components/Welcome#Welcome'],
    },
  },
  // Order = admin sidebar order.
  collections: [FormSubmissions, AwardCategories, Judges, SponsorshipPackages, TeamMembers, Faqs, LegalPages, Media, Documents, Users],
  globals,
  secret,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      // Each running copy of the CMS keeps its own pool, and the Supabase pooler allows 15 connections in all:
      // keep pools small and give idle connections back quickly so several copies never use them all up.
      max: Number(process.env.DATABASE_POOL_MAX || 3),
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 15_000,
      allowExitOnIdle: true,
      ...(databaseSSL ? { ssl: databaseSSL } : {}),
    },
    // Schema changes only through reviewed migration files (pnpm migrate), never by auto-pushing.
    push: false,
  }),
  sharp,
  cors: allowedOrigins,
  csrf: allowedOrigins,
  maxDepth: 4,
  defaultDepth: 1,
  // The website reads the REST API (/api/site/*); GraphQL is switched off.
  graphQL: { disable: true },
  upload: {
    limits: { fileSize: 20 * 1024 * 1024 },
    abortOnLimit: true,
    safeFileNames: true,
    preserveExtension: 4,
  },
  endpoints: siteEndpoints,
  plugins: [
    // Files live in a Supabase Storage bucket through its S3-compatible API.
    // Off when S3_BUCKET is empty (local dev), then files go to apps/cms/public/media.
    s3Storage({
      enabled: storageEnabled,
      alwaysInsertFields: true,
      clientUploads: storageEnabled,
      collections: {
        media: {
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) => publicFileURL(filename, prefix),
        },
        documents: {
          prefix: 'documents',
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) => publicFileURL(filename, prefix),
        },
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'ca-central-1',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
