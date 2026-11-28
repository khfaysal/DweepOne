import { requireRole } from '../server/auth.js'
import { endpoint } from '../server/http.js'
import { preciseWasteMap } from '../server/wasteMap.js'

export default endpoint(['GET'], async (req, res) => {
  const user = await requireRole(req, 'super_admin')
  res.status(200).json(await preciseWasteMap(user))
})
