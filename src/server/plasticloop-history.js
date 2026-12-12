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
  const year = Number(input.year)
  const displayOrder = Number(input.displayOrder)
  if (!Number.isInteger(year) || year < 1850 || year > new Date().getUTCFullYear()) throw new HttpError(400, 'Enter a valid image year.')
  if (!Number.isInteger(displayOrder) || displayOrder < 1 || displayOrder > historyPhotoLimit) throw new HttpError(400, `Choose carousel slot 1–${historyPhotoLimit}.`)
  const acquisitionDate = input.acquisitionDate ?? ''
  if (typeof acquisitionDate !== 'string' || (acquisitionDate !== '' && (!/^\d{4}-\d{2}-\d{2}$/.test(acquisitionDate) ||
      !Number.isFinite(Date.parse(acquisitionDate + 'T00:00:00Z')) ||
      new Date(acquisitionDate + 'T00:00:00Z').toISOString().slice(0, 10) !== acquisitionDate ||
      Number(acquisitionDate.slice(0, 4)) !== year || acquisitionDate > new Date().toISOString().slice(0, 10)))) throw new HttpError(400, 'Enter a valid acquisition date in the selected year.')
  return { year, acquisitionDate, displayOrder, title: textField(input.title, 'title', 120),
    description: textField(input.description, 'description', 1200), source: textField(input.source, 'source', 300) }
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
    .sort({ year: 1, displayOrder: 1 }).limit(historyPhotoLimit).toArray()
}

export async function uploadHistoryImage(data, title) {
  const { bytes, format } = imageBytes(data)
  return uploadAsset(bytes, format, title, 'dweep/plasticloop/history/' + randomUUID(), 'dweep/plasticloop/history')
}

export async function cleanupHistoryAsset(publicId) {
  if (publicId) await destroyPlasticLoopAsset(publicId)
}
