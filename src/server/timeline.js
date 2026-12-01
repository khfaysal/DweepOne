import { collection } from './database.js'
import { HttpError, textField } from './http.js'
import { formatOf, InputError, maxBytes } from './images.js'

export const timelinePhotos = () => collection('timelinePhotos', [
  { key: { year: 1, createdAt: 1 } },
])

export function timelineFields(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'Expected a JSON object.')
  }
  const rawYear = typeof input.year === 'string' && input.year.trim() ? Number(input.year.trim()) : input.year
  if (!Number.isInteger(rawYear) || rawYear < 1900 || rawYear > 2100) {
    throw new HttpError(400, 'Enter a valid year between 1900 and 2100.')
  }
  const title = textField(input.title, 'photo title', 100)
  const caption = input.caption === undefined || input.caption === null || String(input.caption).trim() === ''
    ? ''
    : textField(String(input.caption), 'caption', 400)
  return { year: rawYear, title, caption }
}

export function decodeImageBytes(data) {
  if (typeof data !== 'string' || !data.length || data.length > Math.ceil(maxBytes / 3) * 4) {
    throw new HttpError(400, 'Choose an image up to 3 MiB.')
  }
  const bytes = Buffer.from(data, 'base64')
  if (!bytes.length || bytes.length > maxBytes || bytes.toString('base64') !== data) {
    throw new HttpError(400, 'Invalid image.')
  }
  try {
    return { bytes, format: formatOf(bytes) }
  } catch (error) {
    if (error instanceof InputError) throw new HttpError(400, error.message)
    throw error
  }
}

export function publicTimelinePhoto(doc) {
  return {
    _id: doc._id,
    year: doc.year,
    title: doc.title,
    caption: doc.caption || '',
    url: doc.photo?.url || '',
    width: doc.photo?.width || null,
    height: doc.photo?.height || null,
    createdAt: doc.createdAt || null,
  }
}
