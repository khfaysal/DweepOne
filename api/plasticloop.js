import wasteMap from '../src/server/routes/waste-map.js'
import wasteReports from '../src/server/routes/waste-reports.js'
import adminWasteMap from '../src/server/routes/admin-waste-map.js'
import history from '../src/server/routes/plasticloop-history.js'
import adminHistory from '../src/server/routes/admin-plasticloop-history.js'

const routes = Object.freeze({
  'waste-map': wasteMap,
  'waste-reports': wasteReports,
  'admin-waste-map': adminWasteMap,
  'plasticloop-history': history,
  'admin-plasticloop-history': adminHistory,
})

export default function plasticloop(req, res) {
  const route = req.query?.plasticloopRoute
  if (typeof route !== 'string' || !Object.hasOwn(routes, route)) {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(404).json({ error: 'Unknown PlasticLoop route.' })
  }
  return routes[route](req, res)
}
