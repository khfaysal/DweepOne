import { endpoint } from '../http.js'
import { getDailyVisitorCount, recordVisitorScan, scanPayload, seaRouteDailyCounts, seaRouteVisitorScans } from '../sea-route-visitors.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method === 'POST') scanPayload(req.body)
  const counts = await seaRouteDailyCounts()
  if (req.method === 'GET') {
    return res.status(200).json(await getDailyVisitorCount(counts))
  }
  const scans = await seaRouteVisitorScans()
  return res.status(200).json(await recordVisitorScan(counts, scans, req.body))
})
