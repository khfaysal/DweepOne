import { endpoint } from '../http.js'
import { publishedNotices } from '../travel-notices.js'

export default endpoint(['GET'], async (_req, res) => {
  res.status(200).json({ notices: await publishedNotices() })
})
