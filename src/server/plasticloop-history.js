import { historyPhotoLimit } from '../shared/island-history.js'
import { randomUUID } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { collection } from './database.js'
import { HttpError, textField } from './http.js'
import { destroyPlasticLoopAsset, formatOf, maxBytes, uploadAsset } from './images.js'

export const historyEntries = () => collection('plasticLoopHistory', [
  { key: { published: 1, displayOrder: 1 }, unique: true, partialFilterExpression: { published: true } },
  { key: { updatedAt: -1 } },
])

export function historyFields(input) {
  const year = input.year === null ? null : Number(input.year)
  const displayOrder = Number(input.displayOrder)
  if (year !== null && (!Number.isInteger(year) || year < 1850 || year > new Date().getUTCFullYear())) throw new HttpError(400, 'Enter a valid image year.')
  if (!Number.isInteger(displayOrder) || displayOrder < 1 || displayOrder > historyPhotoLimit) throw new HttpError(400, `Choose carousel slot 1–${historyPhotoLimit}.`)
  const acquisitionDate = input.acquisitionDate ?? ''
  const dateToValidate = typeof acquisitionDate === 'string' && /^\d{4}-\d{2}$/.test(acquisitionDate) ? acquisitionDate + '-01' : acquisitionDate
  if (typeof acquisitionDate !== 'string' || (acquisitionDate !== '' && (!/^\d{4}-\d{2}(?:-\d{2})?$/.test(acquisitionDate) ||
      !Number.isFinite(Date.parse(dateToValidate + 'T00:00:00Z')) ||
      new Date(dateToValidate + 'T00:00:00Z').toISOString().slice(0, 10) !== dateToValidate ||
      Number(acquisitionDate.slice(0, 4)) !== year || dateToValidate > new Date().toISOString().slice(0, 10)))) throw new HttpError(400, 'Enter a valid photo month or date in the selected year.')
  return { year, acquisitionDate, displayOrder, title: textField(input.title, 'title', 120),
    description: textField(input.description, 'description', 1200), source: input.source === '' || input.source === undefined ? '' : textField(input.source, 'source', 300) }
}

export function imageBytes(data) {
  if (typeof data !== 'string' || !data.length || data.length > Math.ceil(maxBytes / 3) * 4) throw new HttpError(400, 'Choose an image up to 3 MiB.')
  const bytes = Buffer.from(data, 'base64')
  if (bytes.toString('base64') !== data) throw new HttpError(400, 'Invalid image data.')
  let format
  try { format = formatOf(bytes) } catch { throw new HttpError(400, 'Choose a JPEG, PNG or WebP image up to 3 MiB.') }
  return { bytes, format }
}

export function historyId(value) {
  if (typeof value !== 'string' || !ObjectId.isValid(value) || new ObjectId(value).toString() !== value.toLowerCase()) throw new HttpError(400, 'Invalid history entry.')
  return new ObjectId(value)
}

export async function publishedHistory(table) {
  table ||= await historyEntries()
  return table.find({ published: true, deleted: { $ne: true } }, { projection: { year: 1, acquisitionDate: 1, title: 1, description: 1, source: 1, displayOrder: 1, url: 1 } })
    .sort({ year: 1, acquisitionDate: 1, displayOrder: 1 }).limit(historyPhotoLimit).toArray()
}

export async function uploadHistoryImage(data, title) {
  const { bytes, format } = imageBytes(data)
  return uploadAsset(bytes, format, title, 'dweep/plasticloop/history/' + randomUUID(), 'dweep/plasticloop/history')
}

export async function cleanupHistoryAsset(publicId) {
  if (publicId) await destroyPlasticLoopAsset(publicId)
}

// Publish a simple photo without inventing its historical date or source.
export async function publishCarouselPhoto(table, input, media = { upload: uploadHistoryImage, cleanup: cleanupHistoryAsset }) {
  const title = textField(input.title, 'tagline', 120)
  const acquisitionDate = input.acquisitionDate ?? ''
  if (typeof acquisitionDate !== 'string' || (acquisitionDate && !/^\d{4}-\d{2}$/.test(acquisitionDate))) throw new HttpError(400, 'Choose a photo month and year.')
  const year = acquisitionDate ? Number(acquisitionDate.slice(0, 4)) : null
  const metadata = historyFields({ title, description: title, source: input.source, year, acquisitionDate, displayOrder: 1 })
  imageBytes(input.data)
  const occupied = await table.find({ published: true }, { projection: { displayOrder: 1 } }).toArray()
  const displayOrder = Array.from({ length: historyPhotoLimit }, (_, i) => i + 1)
    .find(slot => !occupied.some(entry => entry.displayOrder === slot))
  if (!displayOrder) throw new HttpError(409, 'The carousel is full. Unpublish or delete a photo before adding another.')
  const fields = { ...metadata, displayOrder }
  const asset = await media.upload(input.data, title)
  try {
    const now = new Date()
    const entry = { ...fields, ...asset, published: true, revision: 0, createdAt: now, updatedAt: now }
    const { insertedId } = await table.insertOne(entry)
    return { ...entry, _id: insertedId }
  } catch (error) {
    await media.cleanup(asset.cloudinaryPublicId)
    if (error.code === 11000) throw new HttpError(409, 'Another photo was published at the same time. Please try again.')
    throw error
  }
}
