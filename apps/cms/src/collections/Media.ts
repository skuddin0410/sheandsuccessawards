import path from 'path'
import { APIError } from 'payload'
import type { CollectionConfig } from 'payload'
import { fileURLToPath } from 'url'

import { anyone, isStaff } from '../access'
import { GROUP, validUrl } from '../fields/helpers'

const dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Images. In production files are stored in the Supabase Storage bucket (see payload.config.ts);
 * locally they go to apps/cms/public/media.
 *
 * "Original URL": the seed fills it with the picture's address on the original site. If that
 * picture could not be downloaded, the entry has no file yet and the website shows the original address
 * until someone uploads the file here.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Media library' },
  admin: { group: GROUP.library, defaultColumns: ['filename', 'alt', 'sourceUrl', 'createdAt'], useAsTitle: 'alt' },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  fields: [
    { name: 'alt', type: 'text', admin: { description: 'Describe the image for screen readers and Google Images.' } },
    {
      name: 'sourceUrl',
      type: 'text',
      index: true,
      label: 'Original URL',
      validate: validUrl,
      admin: { position: 'sidebar', description: 'Where this picture came from (the original site). Shown on the website while no file is uploaded.' },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data, req, operation, originalDoc }) => {
        const hasFile = Boolean(req.file || data?.filename || originalDoc?.filename)
        if (operation === 'create' && !hasFile && !data?.sourceUrl) {
          throw new APIError('Choose an image file to upload.', 400, undefined, true)
        }
        return data
      },
    ],
  },
  upload: {
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    // The seed may create an entry with only its original URL (see above).
    filesRequiredOnCreate: false,
    focalPoint: true,
    // No SVG: SVG files can contain scripts.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
    imageSizes: [
      { name: 'thumbnail', width: 300, height: 300, position: 'centre', formatOptions: { format: 'webp', options: { quality: 82 } } },
      // People photos (judges, testimonials): narrow and uncropped, so the page can keep heads in view.
      { name: 'portrait', width: 260, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'card', width: 640, formatOptions: { format: 'webp', options: { quality: 82 } } },
      // Section pictures and the hero slider (shown 450–600px wide, sharp on retina screens).
      { name: 'medium', width: 960, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1280, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'xlarge', width: 1920, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
  },
}
