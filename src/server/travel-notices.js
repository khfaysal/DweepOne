import { ObjectId } from 'mongodb'
import { collection } from './database.js'
import { HttpError, textField } from './http.js'

export const noticeEntries = () => collection('travelNotices', [
  { key: { published: 1, updatedAt: -1 } },
])

export function noticeFields(input) {
  if (!['information', 'important', 'urgent'].includes(input.priority)) throw new HttpError(400, 'Choose a valid priority.')
  const sourceUrl = typeof input.sourceUrl === 'string' ? input.sourceUrl.trim() : ''
  if (sourceUrl) {
    let url
    try { url = new URL(sourceUrl) } catch { throw new HttpError(400, 'Enter a valid source URL.') }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || sourceUrl.length > 2000) throw new HttpError(400, 'Enter an HTTP or HTTPS source URL without credentials.')
  }
  return { title: textField(input.title, 'title', 160), body: textField(input.body, 'notice details', 5000),
    source: textField(input.source, 'source or issuing authority', 300), sourceUrl, priority: input.priority }
}

export async function publishedNotices(table) {
  table ||= await noticeEntries()
  return table.find({ published: true, deleted: { $ne: true } }, {
    projection: { title: 1, body: 1, source: 1, sourceUrl: 1, priority: 1, updatedAt: 1 },
  }).sort({ updatedAt: -1, _id: -1 }).toArray()
}

export async function saveNotice(table, input) {
  const now = new Date()
  if (input.action === 'create') {
    const record = { ...noticeFields(input), published: false, revision: 0, createdAt: now, updatedAt: now }
    const result = await table.insertOne(record)
    return { ...record, _id: result.insertedId }
  }
  if (typeof input.id !== 'string' || !/^[a-f0-9]{24}$/i.test(input.id)) throw new HttpError(400, 'Invalid notice ID.')
  if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new HttpError(400, 'Refresh the notice before changing it.')
  let changes = { updatedAt: now }
  if (input.action === 'save') changes = { ...changes, ...noticeFields(input) }
  else if (input.action === 'publish') changes.published = true
  else if (input.action === 'unpublish') changes.published = false
  else if (input.action === 'delete') changes = { ...changes, published: false, deleted: true }
  else throw new HttpError(400, 'Unknown notice action.')
  const result = await table.updateOne({ _id: new ObjectId(input.id), revision: input.revision, deleted: { $ne: true } }, { $set: changes, $inc: { revision: 1 } })
  if (!result.matchedCount) throw new HttpError(409, 'This notice changed. Refresh before saving.')
  return { saved: true }
}
