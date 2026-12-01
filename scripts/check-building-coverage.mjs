import { readFile, writeFile } from 'node:fs/promises'
import { prepareBuildings } from '../src/client/src/explorer/buildingData.js'

// Deliberately never log the token, endpoint URL, or signed tile URLs.
const token = process.env.VITE_CESIUM_ION_TOKEN?.trim()
const collection = JSON.parse(await readFile('src/client/public/geography/buildings.geojson', 'utf8'))
const buildings = prepareBuildings(collection)
const report = {
  checkedAt: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()),
  area: { west: 92.305, south: 20.568, east: 92.350, north: 20.649 },
  assetId: 96188,
  access: 'not-tested-no-token',
  coverage: 'unverified', sufficientForDefault: false,
  decision: 'Use local OSM footprint extrusion until island-wide Cesium coverage is reviewed.',
  local: {
    inputFeatures: collection.features.length, reviewedUniquePolygons: buildings.length,
    verifiedHeights: buildings.filter(b => b.heightInfo.kind === 'verified').length,
    taggedHeights: buildings.filter(b => b.heightInfo.kind === 'tagged').length,
    estimatedHeights: buildings.filter(b => b.heightInfo.kind === 'estimated').length,
    review: 'Structural, island bounds, closed rings, OSM identity and duplicate geometry checks; individual locations and heights are not surveyed or independently imagery verified.',
  },
  limitation: 'No configured ion token; live tiles and visual coverage could not be inspected. This is not evidence that Cesium has no buildings here.',
}
if (token) {
  try {
    const response = await fetch(`https://api.cesium.com/v1/assets/96188/endpoint?access_token=${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(15000) })
    report.access = response.ok ? 'endpoint-accessible' : `endpoint-http-${response.status}`
    report.limitation = 'Endpoint access alone does not establish geographic coverage. Complete the browser checklist in docs/buildings-and-landmarks.md.'
  } catch {
    report.access = 'endpoint-unreachable'
    report.limitation = 'The endpoint request failed or timed out; live coverage remains unverified.'
  }
}
await writeFile('docs/building-coverage.json', `${JSON.stringify(report, null, 2)}\n`)
console.log(JSON.stringify(report, null, 2))
