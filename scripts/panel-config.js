import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { normalizePath } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'
import { localApi } from './local-api.js'

export function panelConfig(panel, port, outDir = 'dist') {
  const folder = new URL('../src/' + panel + '/', import.meta.url)
  const root = fileURLToPath(folder)
  const cesiumAssets = ['Workers', 'ThirdParty', 'Assets', 'Widgets'].map(name => ({
    src: normalizePath(fileURLToPath(new URL(`../node_modules/cesium/Build/Cesium/${name}`, import.meta.url))),
    dest: `cesiumStatic/${name}`,
    rename: { stripBase: 5 },
  }))
  return {
    root,
    envDir: fileURLToPath(new URL('../', import.meta.url)),
    cacheDir: fileURLToPath(new URL('../node_modules/.vite/' + panel, import.meta.url)),
    define: { 'import.meta.env.PANEL': JSON.stringify(panel), 'import.meta.env.SAME_ORIGIN_PANELS': 'false',
      ...(panel === 'client' ? { CESIUM_BASE_URL: JSON.stringify('/cesiumStatic/') } : {}) },
    server: {
      port,
      strictPort: true,
      fs: { allow: ['.', '../shared', '../client/src/assets/saint-martin-hero.png', '../../node_modules'].map(path => fileURLToPath(new URL(path, folder))) },
    },
    build: { outDir, emptyOutDir: true },
    plugins: [react(), localApi(), ...(panel === 'client' ? [viteStaticCopy({ targets: cesiumAssets })] : [])],
  }
}
