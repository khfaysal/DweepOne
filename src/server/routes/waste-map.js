import { endpoint } from '../http.js'
import { publicWasteMap } from '../wasteMap.js'

export default endpoint(['GET'], async (_req, res) => res.status(200).json(await publicWasteMap()))
