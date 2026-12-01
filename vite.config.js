import { panelConfig } from './scripts/panel-config.js'
import vercel from './vercel.json' with { type: 'json' }

const config = panelConfig('client', 5173, '../../dist')
config.appType = 'mpa'
config.plugins.push({
  name: 'preview-panel-routes',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url, 'http://localhost')
      const route = vercel.rewrites.find(rule => rule.source === url.pathname.replace(/\/$/, ''))
      if (route) req.url = route.destination + url.search
      next()
    })
  },
})
export default config
