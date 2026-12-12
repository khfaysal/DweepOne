import { requireRole } from '../auth.js'
import { endpoint, HttpError } from '../http.js'
import { noticeEntries, saveNotice } from '../travel-notices.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'super_admin')
  if ((user.access || 'owner') !== 'owner') throw new HttpError(403, 'Only the super admin owner can manage travel notices.')
  const table = await noticeEntries()
  if (req.method === 'GET') return res.status(200).json({ notices: await table.find({ deleted: { $ne: true } }).sort({ updatedAt: -1, _id: -1 }).toArray() })
  res.status(req.body.action === 'create' ? 201 : 200).json(await saveNotice(table, req.body))
})
