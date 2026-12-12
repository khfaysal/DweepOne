// Adapt the Vercel handlers to Vite's local HTTP server. Production uses api/ directly.
const handlers = {
  '/api/travel-notices': () => import('../src/server/routes/travel-notices.js'),
  '/api/admin-travel-notices': () => import('../src/server/routes/admin-travel-notices.js'),
  '/api/service-requests': () => import('../src/server/routes/service-requests.js'),
  '/api/table-reservations': () => import('../src/server/routes/table-reservations.js'),
  '/api/sea-route-visitors': () => import('../src/server/routes/sea-route-visitors.js'),
  '/api/auth': () => import('../src/server/routes/auth.js'),
  '/api/admin': () => import('../api/admin.js'),
  '/api/businesses': () => import('../src/server/routes/businesses.js'),
  '/api/vendor': () => import('../src/server/routes/vendor.js'),
  '/api/images': () => import('../src/server/routes/images.js'),
  '/api/places': () => import('../src/server/routes/places.js'),
  '/api/pois': () => import('../src/server/routes/pois.js'),
  '/api/vendor-places': () => import('../src/server/routes/vendor-places.js'),
  '/api/admin-places': () => import('../src/server/routes/admin-places.js'),
  '/api/waste-map': () => import('../src/server/routes/waste-map.js'),
  '/api/plasticloop': () => import('../api/plasticloop.js'),
  '/api/waste-reports': () => import('../src/server/routes/waste-reports.js'),
  '/api/admin-waste-map': () => import('../src/server/routes/admin-waste-map.js'),
  '/api/plasticloop-history': () => import('../src/server/routes/plasticloop-history.js'),
  '/api/admin-plasticloop-history': () => import('../src/server/routes/admin-plasticloop-history.js'),
}

export function localApi() {
  return {
    name: 'dweep-local-api', apply: 'serve',
    configurePreviewServer: installApi,
    configureServer: installApi,
  }
}

function installApi(server) {
  if (process.env.VERCEL || process.env.VERCEL_ENV) return
  try { process.loadEnvFile(new URL('../.env.local', import.meta.url)) } catch (error) { if (error.code !== 'ENOENT') throw error }
  server.middlewares.use(async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    if (!Object.hasOwn(handlers, url.pathname)) return next()
    res.status = code => { res.statusCode = code; return res }
    res.json = value => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(value)) }
    try {
      req.query = Object.fromEntries(url.searchParams)
      if (['POST','PATCH'].includes(req.method)) {
        const chunks = []
        let size = 0
        for await (const chunk of req) {
          size += chunk.length
          if (size > 4.5 * 1024 * 1024) return res.status(413).json({ error: 'Request body is too large.' })
          chunks.push(chunk)
        }
        if (size && req.headers['content-type']?.split(';')[0] === 'application/json') {
          try { req.body = JSON.parse(Buffer.concat(chunks).toString()) }
          catch { return res.status(400).json({ error: 'Invalid JSON.' }) }
        }
      }
      await (await handlers[url.pathname]()).default(req, res)
    } catch { res.status(503).json({ error: 'Local API unavailable.' }) }
  })
}
