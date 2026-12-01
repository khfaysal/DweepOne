import { requireRole } from '../auth.js'
import { endpoint } from '../http.js'
import { preciseWasteMap } from '../wasteMap.js'

export default endpoint(['GET'], async (req, res) => {
  const user = await requireRole(req, 'super_admin')
  res.status(200).json(await preciseWasteMap(user))
})
