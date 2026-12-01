import { requireRole } from '../auth.js'
import { endpoint, HttpError } from '../http.js'
import { digest, uploadAsset } from '../images.js'
import { mediaFolder } from '../media-folders.js'
import { audit, id, recordAudit } from '../platform.js'
import { decodeImageBytes, publicTimelinePhoto, timelineFields, timelinePhotos } from '../timeline.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  if (req.method === 'GET') {
    const rows = await (await timelinePhotos()).find({}).sort({ year: 1, createdAt: 1 }).limit(50).toArray()
    return res.status(200).json({ photos: rows.map(publicTimelinePhoto) })
  }

  const user = await requireRole(req, 'super_admin')
  if (!['owner', 'reviewer'].includes(user.access)) {
    throw new HttpError(403, 'Your account does not have this permission.')
  }

  const input = req.body
  const table = await timelinePhotos()
  const logs = await audit()

  if (input.action === 'create') {
    const fields = timelineFields(input)
    const { bytes, format } = decodeImageBytes(input.data)
    const folder = mediaFolder('super_admin', 'timeline', user.id)
    const photo = await uploadAsset(bytes, format, `${fields.year} ${fields.title}`, folder + '/' + digest(bytes), folder)
    const now = new Date()
    const doc = { ...fields, photo, ownerId: id(user.id), createdAt: now, updatedAt: now }
    const { insertedId } = await table.insertOne(doc)
    await recordAudit(logs, user, 'add timeline photo', `${fields.year} · ${fields.title}`, '')
    return res.status(201).json({ photo: publicTimelinePhoto({ ...doc, _id: insertedId }) })
  }

  if (input.action === 'update') {
    const photoId = id(input.id)
    const fields = timelineFields(input)
    const updated = await table.findOneAndUpdate(
      { _id: photoId },
      { $set: { ...fields, updatedAt: new Date() } },
      { returnDocument: 'after' },
    )
    if (!updated) throw new HttpError(404, 'Timeline photo not found.')
    await recordAudit(logs, user, 'update timeline photo', `${fields.year} · ${fields.title}`, '')
    return res.status(200).json({ photo: publicTimelinePhoto(updated) })
  }

  if (input.action === 'delete') {
    const photoId = id(input.id)
    const removed = await table.findOneAndDelete({ _id: photoId })
    if (!removed) throw new HttpError(404, 'Timeline photo not found.')
    await recordAudit(logs, user, 'remove timeline photo', `${removed.year} · ${removed.title}`, '')
    return res.status(200).json({ deleted: true })
  }

  throw new HttpError(400, 'Unknown timeline action.')
})
