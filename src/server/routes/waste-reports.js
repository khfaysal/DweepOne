import { endpoint, HttpError } from '../http.js'
import { requireRole } from '../auth.js'
import { addWasteReportPhoto, listMyWasteReports, submitWasteReport } from '../wasteMap.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'customer')
  if (req.method === 'GET') return res.status(200).json(await listMyWasteReports(user, req.query?.before))
  if (req.body.action === 'photo') return res.status(200).json(await addWasteReportPhoto(user, req.body))
  if (req.body.action && req.body.action !== 'submit') throw new HttpError(400, 'Unknown waste report action.')
  return res.status(201).json(await submitWasteReport(req.body, user))
})
