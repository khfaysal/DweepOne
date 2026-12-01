import { endpoint } from '../http.js'
import { publishedHistory } from '../plasticloop-history.js'

export default endpoint(['GET'], async (_req, res) => {
  res.status(200).json({ entries: await publishedHistory() })
})
