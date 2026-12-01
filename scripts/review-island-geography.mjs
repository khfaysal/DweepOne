import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'

const inputDir = resolve(process.argv[2] || 'geography-candidates')
const outputDir = resolve(process.argv[3] || 'src/client/public/geography')
const categories = ['boundaries', 'roads', 'footpaths', 'buildings', 'beaches', 'lodging', 'restaurants', 'ferries', 'attractions', 'emergency']

// Review of the 2026-11-25 OSM API extract: one ferry node belongs to the
// mainland, and one terminal node duplicates the island terminal footprint.
const excluded = new Set(['node/368384602', 'node/368385685'])

await mkdir(outputDir, { recursive: true })
for (const category of categories) {
  const collection = JSON.parse(await readFile(join(inputDir, `${category}.geojson`), 'utf8'))
  collection.features = collection.features.filter(feature => !excluded.has(feature.id))
  collection.attribution = '© OpenStreetMap contributors'
  collection.sourceUrl = 'https://www.openstreetmap.org/copyright'
  collection.license = 'ODbL 1.0'
  collection.licenseUrl = 'https://opendatacommons.org/licenses/odbl/1-0/'
  if (category === 'boundaries') {
    const main = collection.features.find(feature => feature.id === 'way/431866286')
    if (!main) throw new Error('The expected Saint Martin coastline is missing; review the new extract')
    main.properties.name = "St. Martin's Island"
    main.properties.osmRelation = 'relation/3486072'
  }
  await writeFile(join(outputDir, `${category}.geojson`), `${JSON.stringify(collection)}\n`)
  console.log(`${category}: ${collection.features.length}`)
}
