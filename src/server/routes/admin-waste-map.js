import { requireRole } from '../auth.js'
import { endpoint, HttpError } from '../http.js'
import { approveWasteReport, assignWasteCollector, preciseWasteMap, wasteCollectors } from '../wasteMap.js'
import { changeWasteStatus, uploadCleanupPhoto } from '../waste-cleanup.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'super_admin')
  if (req.method === 'POST') {
    if (req.body.action === 'status') return res.status(200).json(await changeWasteStatus(user, req.body))
    if (req.body.action === 'cleanup-photo') return res.status(200).json(await uploadCleanupPhoto(user, req.body))
    if (req.body.action === 'approve') return res.status(200).json(await approveWasteReport(user, req.body))
    if (req.body.action === 'assign') return res.status(200).json(await assignWasteCollector(user, req.body))
    throw new HttpError(400, 'Unknown action.')
  }
  res.status(200).json(req.query?.view === 'collectors' ? await wasteCollectors(user) : await preciseWasteMap(user))
})
