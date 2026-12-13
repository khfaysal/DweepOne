import { HttpError } from './http.js'
import { createHash } from 'node:crypto'
import { collection, closeDatabase } from './database.js'
import { v2 as cloudinary } from 'cloudinary'

export const maxBytes = 3 * 1024 * 1024
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export class InputError extends Error {}

function required(key) {
  if (!process.env[key]?.trim()) throw new HttpError(503, 'Image uploads are not configured on this server. Please contact support.')
  return process.env[key].trim()
}

export function images() {
  return collection('images', [{ key: { archived: 1, _id: 1 } }])
}

export { closeDatabase as closeImages }

export function metadata(input, partial = false) {
  const fields = {}
  for (const [key, limit] of Object.entries({ name: 100, category: 80, altText: 500 })) {
    if (partial && input[key] === undefined) continue
    const value = input[key]
    if (typeof value !== 'string' || value.length > limit || (key !== 'altText' && !value.trim())) {
      throw new InputError('Invalid ' + key)
    }
    fields[key] = value.trim()
  }
  if (!Object.keys(fields).length) throw new InputError('Missing metadata')
  return fields
}

export function formatOf(bytes) {
  if (!bytes.length || bytes.length > maxBytes) throw new InputError('Invalid image size')
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png'
  if (bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'jpg'
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  throw new InputError('Expected PNG, JPEG or WebP')
}

export async function storeImage(bytes, input) {
  const fields = metadata(input)
  const format = formatOf(bytes)
  const _id = digest(bytes)
  const collection = await images()
  const existing = await collection.findOne({ _id })
  if (existing) return existing
  const asset = await uploadAsset(bytes, format, fields.name, 'dweep/images/' + _id, 'dweep/images')
  const now = new Date()
  const doc = { ...fields, ...asset, createdAt: now, updatedAt: now, archived: false }
  await collection.updateOne({ _id }, { $setOnInsert: doc }, { upsert: true })
  return collection.findOne({ _id })
}

export async function uploadAsset(bytes, format, name, publicId, folder) {
  cloudinary.config({
    cloud_name: required('CLOUDINARY_CLOUD_NAME'),
    api_key: required('CLOUDINARY_API_KEY'),
    api_secret: required('CLOUDINARY_API_SECRET'),
    secure: true,
  })
  let asset
  try {
    asset = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream({
        public_id: publicId, overwrite: false, resource_type: 'image',
        allowed_formats: [format], asset_folder: folder, display_name: name,
      }, (error, result) => error ? reject(error) : resolve(result)).end(bytes)
    })
  } catch (error) {
    const status = Number(error?.http_code || error?.error?.http_code)
    // Only log the provider and status, never raw errors containing signed requests or credentials.
    console.error('Image storage upload failed', { provider: 'cloudinary', status: Number.isInteger(status) ? status : 'unknown' })
    if ([401, 403].includes(status)) throw new HttpError(503, 'Image storage authentication failed. Please contact support.')
    if ([420, 429].includes(status)) throw new HttpError(503, 'Image storage is temporarily at capacity. Please try again later.')
    throw new HttpError(502, 'Image storage could not complete the upload. Please try again or choose another picture.')
  }
  if (!asset || asset.public_id !== publicId || !asset.secure_url?.startsWith('https://res.cloudinary.com/') ||
      !(asset.width > 0 && asset.height > 0)) throw new HttpError(502, 'Image storage returned an invalid upload response. Please try again.')
  return { cloudinaryPublicId: publicId, url: asset.secure_url, width: asset.width, height: asset.height }
}

export async function destroyPlasticLoopAsset(publicId) {
  if (typeof publicId !== 'string' || !/^dweep\/plasticloop\/history\/[a-f0-9-]{36}$/.test(publicId)) throw new InputError('Invalid PlasticLoop asset ID')
  cloudinary.config({ cloud_name: required('CLOUDINARY_CLOUD_NAME'), api_key: required('CLOUDINARY_API_KEY'), api_secret: required('CLOUDINARY_API_SECRET'), secure: true })
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true })
  if (!['ok', 'not found'].includes(result.result)) throw new Error('Asset cleanup failed')
}

export async function destroyWasteReportAsset(publicId) {
  if (typeof publicId !== 'string' || !/^dweep\/plasticloop\/reports\/[a-f0-9]{24}\/[a-f0-9-]{36}$/.test(publicId)) throw new InputError('Invalid waste report asset ID')
  cloudinary.config({ cloud_name: required('CLOUDINARY_CLOUD_NAME'), api_key: required('CLOUDINARY_API_KEY'), api_secret: required('CLOUDINARY_API_SECRET'), secure: true })
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true })
  if (!['ok', 'not found'].includes(result.result)) throw new Error('Asset cleanup failed')
}
