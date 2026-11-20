import { createHash } from 'node:crypto'
import { MongoClient } from 'mongodb'
import { v2 as cloudinary } from 'cloudinary'

export const maxBytes = 3 * 1024 * 1024
export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
export class InputError extends Error {}

function required(key) {
  if (!process.env[key]) throw new Error('Missing service configuration')
  return process.env[key]
}

let connection
async function connect() {
  const client = new MongoClient(required('MONGODB_URI'), { maxPoolSize: 5, serverSelectionTimeoutMS: 5000 })
  try {
    const collection = client.db(required('MONGODB_DATABASE')).collection('images')
    await collection.createIndex({ archived: 1, _id: 1 })
    return { client, collection }
  } catch (error) {
    await client.close()
    throw error
  }
}

export async function images() {
  connection ??= connect().catch(error => {
    connection = undefined
    throw error
  })
  return (await connection).collection
}

export async function closeImages() {
  const active = await connection
  connection = undefined
  await active?.client.close()
}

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
  cloudinary.config({
    cloud_name: required('CLOUDINARY_CLOUD_NAME'),
    api_key: required('CLOUDINARY_API_KEY'),
    api_secret: required('CLOUDINARY_API_SECRET'),
    secure: true,
  })
  const publicId = 'dweep/images/' + _id
  const asset = await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({
      public_id: publicId, overwrite: false, resource_type: 'image',
      allowed_formats: [format], asset_folder: 'dweep/images', display_name: fields.name,
    }, (error, result) => error ? reject(error) : resolve(result)).end(bytes)
  })
  if (asset.public_id !== publicId || !asset.secure_url?.startsWith('https://res.cloudinary.com/') ||
      !(asset.width > 0 && asset.height > 0)) throw new Error('Invalid upload response')
  const now = new Date()
  const doc = { ...fields, cloudinaryPublicId: publicId, url: asset.secure_url,
    width: asset.width, height: asset.height, createdAt: now, updatedAt: now, archived: false }
  await collection.updateOne({ _id }, { $setOnInsert: doc }, { upsert: true })
  return collection.findOne({ _id })
}
