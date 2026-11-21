import { defineConfig } from 'vite'
import { localApi } from './scripts/local-api.js'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'client',
  envDir: '..',
  build: { outDir: '../dist', emptyOutDir: true },
  plugins: [react(), localApi()],
})
