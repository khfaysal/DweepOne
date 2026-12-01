import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { closeDatabase } from '../src/server/database.js'
import { places } from '../src/server/places.js'
import { syncImportedPois } from '../src/server/poiImport.js'

async function main() {
  const args = process.argv.slice(2)
  const fileIndex = args.indexOf('--file')
  if (args.some((arg, index) => arg !== '--apply' && arg !== '--file' && (fileIndex === -1 || index !== fileIndex + 1)) ||
      (fileIndex !== -1 && !args[fileIndex + 1])) throw new Error('Usage: node scripts/import-island-pois.mjs [--apply] [--file path]')
  const file = fileIndex !== -1 ? resolve(args[fileIndex + 1]) : resolve('src/client/public/geography/pois.geojson')
  const collection = JSON.parse(await readFile(file, 'utf8'))
  try {
    const report = await syncImportedPois(collection, { table: await places(), apply: args.includes('--apply') })
    console.log(JSON.stringify(report, null, 2))
  } finally { await closeDatabase() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch(error => {
  console.error(error.status ? error.message : 'POI import unavailable. Check database connection and input file.')
  process.exitCode = 1
})
