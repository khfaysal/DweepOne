import { endpoint } from '../http.js'
import { getDailyVisitorCount, recordVisitorScan, seaRouteDailyCounts, seaRouteVisitorScans } from '../sea-route-visitors.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const counts = await seaRouteDailyCounts()
  if (req.method === 'GET') {
    return res.status(200).json(await getDailyVisitorCount(counts))
  }
  const scans = await seaRouteVisitorScans()
  return res.status(200).json(await recordVisitorScan(counts, scans, req.body))
})
