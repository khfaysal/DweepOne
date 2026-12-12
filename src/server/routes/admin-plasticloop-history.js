import { requireRole } from '../auth.js'
import { endpoint, HttpError } from '../http.js'
import { publishCarouselPhoto, cleanupHistoryAsset, historyEntries, historyFields, historyId, imageBytes, uploadHistoryImage } from '../plasticloop-history.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'super_admin')
  if ((user.access || 'owner') !== 'owner') throw new HttpError(403, 'Only the super admin owner can manage historical photos.')
  const table = await historyEntries()
  if (req.method === 'GET') return res.status(200).json({ entries: await table.find({ deleted: { $ne: true } }).sort({ displayOrder: 1, updatedAt: -1 }).limit(100).toArray() })
  const input = req.body
  const now = new Date()
  if (input.action === 'upload-publish') return res.status(201).json({ entry: await publishCarouselPhoto(table, input) })
  if (input.action === 'create') {
    const fields = historyFields(input)
    imageBytes(input.data)
    const asset = await uploadHistoryImage(input.data, fields.title)
    try {
      const record = { ...fields, ...asset, published: false, revision: 0, createdAt: now, updatedAt: now }
      const result = await table.insertOne(record)
      return res.status(201).json({ entry: { ...record, _id: result.insertedId } })
    } catch (error) { await cleanupHistoryAsset(asset.cloudinaryPublicId); throw error }
  }
  const _id = historyId(input.id)
  if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new HttpError(400, 'Refresh the entry before changing it.')
  const current = await table.findOne({ _id, deleted: { $ne: true } })
  if (!current || current.revision !== input.revision) throw new HttpError(409, 'This entry changed. Refresh before saving.')
  const filter = { _id, revision: input.revision, deleted: { $ne: true } }
  let changes = { updatedAt: now }
  let replacement
  if (input.action === 'save' || input.action === 'replace') {
    changes = { ...changes, ...historyFields(input) }
    if (input.action === 'replace') { imageBytes(input.data); replacement = await uploadHistoryImage(input.data, changes.title); changes = { ...changes, ...replacement } }
  } else if (input.action === 'publish') {
    historyFields(current)
    changes.published = true
  } else if (input.action === 'unpublish') changes.published = false
  else if (input.action === 'delete') { changes.published = false; changes.deleted = true }
  else throw new HttpError(400, 'Unknown history action.')
  try {
    const result = await table.updateOne(filter, { $set: changes, $inc: { revision: 1 } })
    if (!result.matchedCount) throw new HttpError(409, 'This entry changed. Refresh before saving.')
  } catch (error) {
    if (replacement) await cleanupHistoryAsset(replacement.cloudinaryPublicId)
    if (error.code === 11000) throw new HttpError(409, 'This carousel slot already has a published image.')
    throw error
  }
  const oldAssets = [...(current.retiredAssets || []), ...(['replace', 'delete'].includes(input.action) ? [current.cloudinaryPublicId] : [])]
  for (const publicId of oldAssets) {
    try { await cleanupHistoryAsset(publicId); await table.updateOne({ _id }, { $pull: { retiredAssets: publicId } }) }
    catch { await table.updateOne({ _id }, { $addToSet: { retiredAssets: publicId } }); }
  }
  res.status(200).json({ saved: true })
})
