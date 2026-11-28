import { endpoint } from '../server/http.js'
import { publicWasteMap } from '../server/wasteMap.js'

export default endpoint(['GET'], async (_req, res) => res.status(200).json(await publicWasteMap()))
