import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'

const input = process.argv[2]
if (!input) throw new Error('Usage: node scripts/prepare-overpass-geojson.mjs <turbo-export.geojson> [output-directory]')
const outputDir = resolve(process.argv[3] || 'geography-candidates')
const source = JSON.parse(await readFile(resolve(input), 'utf8'))
if (source.type !== 'FeatureCollection' || !Array.isArray(source.features)) throw new Error('Expected an Overpass Turbo GeoJSON FeatureCollection')
const categories = ['boundaries', 'roads', 'footpaths', 'buildings', 'beaches', 'lodging', 'restaurants', 'ferries', 'attractions', 'emergency']
const output = Object.fromEntries(categories.map(name => [name, []]))
const seen = new Set()

function categoryOf(tags) {
  if (tags.natural === 'coastline') return 'boundaries'
  if (tags.amenity === 'ferry_terminal') return 'ferries'
  if (['hospital', 'clinic', 'doctors', 'pharmacy', 'police', 'fire_station'].includes(tags.amenity) || tags.emergency) return 'emergency'
  if (tags.amenity === 'restaurant') return 'restaurants'
  if (['hotel', 'guest_house', 'hostel', 'motel', 'chalet', 'apartment'].includes(tags.tourism) || tags.leisure === 'resort') return 'lodging'
  if (tags.natural === 'beach') return 'beaches'
  if (['attraction', 'viewpoint', 'museum', 'information', 'gallery'].includes(tags.tourism)) return 'attractions'
  if (['path', 'footway', 'pedestrian', 'steps', 'track', 'bridleway'].includes(tags.highway)) return 'footpaths'
  if (tags.highway && tags.highway !== 'rest_area') return 'roads'
  if (tags.building && tags.building !== 'no') return 'buildings'
  return null
}

for (const feature of source.features) {
  const tags = feature.properties || {}
  const id = tags['@id']
  if (!/^(node|way)\/\d+$/.test(id || '') || tags['@tainted'] || seen.has(id)) continue
  const category = categoryOf(tags)
  if (!category) continue
  let geometry = feature.geometry
  if (!geometry || !['Point', 'LineString', 'Polygon'].includes(geometry.type)) continue
  if (category === 'boundaries' && geometry.type === 'LineString') {
    const line = geometry.coordinates
    if (line.length < 4 || line[0][0] !== line.at(-1)[0] || line[0][1] !== line.at(-1)[1]) continue
    geometry = { type: 'Polygon', coordinates: [line] }
  }
  seen.add(id)
  output[category].push({
    type: 'Feature', id, geometry,
    properties: {
      osmId: id,
      name: tags['name:en'] || tags.name || null,
      kind: tags.highway || tags.tourism || tags.amenity || tags.natural || tags.leisure || tags.building || null,
      ...Object.fromEntries(['height', 'building:levels', 'min_height', 'building:min_level', 'roof:height', 'source:height', 'building'].filter(key => tags[key] !== undefined).map(key => [key, tags[key]])),
    },
  })
}

await mkdir(outputDir, { recursive: true })
for (const category of categories) {
  await writeFile(join(outputDir, `${category}.geojson`), `${JSON.stringify({ type: 'FeatureCollection', features: output[category] })}\n`)
  console.log(`${category}: ${output[category].length}`)
}
