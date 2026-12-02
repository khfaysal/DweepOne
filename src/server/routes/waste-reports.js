import { endpoint } from '../http.js'
import { submitWasteReport } from '../wasteMap.js'

export default endpoint(['POST'], async (req, res) => res.status(201).json(await submitWasteReport(req.body)))
