import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { localApi } from './local-api.js'

export function panelConfig(panel, port, outDir = 'dist') {
  const folder = new URL('../' + panel + '/', import.meta.url)
  const root = fileURLToPath(folder)
  return {
    root,
    envDir: '..',
    cacheDir: '../node_modules/.vite/' + panel,
    define: { 'import.meta.env.PANEL': JSON.stringify(panel), 'import.meta.env.SAME_ORIGIN_PANELS': 'false' },
    server: {
      port,
      strictPort: true,
      fs: { allow: ['.', '../shared', '../password-policy.js', '../client/src/assets/saint-martin-hero.png', '../node_modules'].map(path => fileURLToPath(new URL(path, folder))) },
    },
    build: { outDir, emptyOutDir: true },
    plugins: [react(), localApi()],
  }
}
