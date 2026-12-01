import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const geography = resolve(root, 'src/client/public/geography')
const bbox = [20.575, 92.314, 20.637, 92.339] // south, west, north, east
const keys = ['tourism', 'amenity', 'shop', 'leisure', 'historic', 'natural', 'place', 'building', 'office', 'highway', 'public_transport', 'aeroway', 'railway']
const names = ['name', 'name:en', 'name:bn']
const query = `[out:json][timeout:90];(${names.map(key => `nwr["${key}"](${bbox.join(',')});`).join('')});out body geom;`

const categoryByKey = {
  tourism: 'tourism', amenity: 'amenity', shop: 'shop', leisure: 'leisure',
  historic: 'historic', natural: 'natural', place: 'place', building: 'building',
  office: 'office', public_transport: 'transport', aeroway: 'transport', railway: 'transport',
}
const excludedValues = new Set(['no', 'proposed', 'construction', 'disused', 'abandoned'])

export function categoryOf(tags) {
  if (tags.amenity === 'ferry_terminal' || ['bus_stop', 'ferry_terminal', 'platform'].includes(tags.highway)) return 'transport'
  for (const [key, category] of Object.entries(categoryByKey)) {
    if (tags[key] && !excludedValues.has(tags[key]) && (key === 'building' || tags[key] !== 'yes')) return category
  }
  return null
}

function onSegment(point, a, b) {
  const cross = (point[0] - a[0]) * (b[1] - a[1]) - (point[1] - a[1]) * (b[0] - a[0])
  return Math.abs(cross) < 1e-11 && point[0] >= Math.min(a[0], b[0]) && point[0] <= Math.max(a[0], b[0]) && point[1] >= Math.min(a[1], b[1]) && point[1] <= Math.max(a[1], b[1])
}

export function inRing(point, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j]
    if (onSegment(point, a, b)) return true
    if ((a[1] > point[1]) !== (b[1] > point[1]) && point[0] < (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside
  }
  return inside
}

function inPolygon(point, rings) {
  return inRing(point, rings[0]) && !rings.slice(1).some(ring => inRing(point, ring))
}

function representativePoint(rings) {
  const outer = rings[0]
  const xs = outer.map(p => p[0]), ys = outer.map(p => p[1])
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  const center = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2]
  if (inPolygon(center, rings)) return center
  for (let grid = 3; grid <= 17; grid += 2) {
    const candidates = []
    for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) {
      const point = [box[0] + (x + .5) * (box[2] - box[0]) / grid, box[1] + (y + .5) * (box[3] - box[1]) / grid]
      if (inPolygon(point, rings)) candidates.push(point)
    }
    if (candidates.length) return candidates.sort((a, b) => distance(a, center) - distance(b, center))[0]
  }
  return outer.find(point => inPolygon(point, rings)) || null
}

function distance(a, b) {
  const dx = (a[0] - b[0]) * 104000, dy = (a[1] - b[1]) * 111000
  return Math.hypot(dx, dy)
}

function pointOnLine(line) {
  let total = 0
  const lengths = []
  for (let i = 1; i < line.length; i++) { const length = distance(line[i - 1], line[i]); lengths.push(length); total += length }
  let remaining = total / 2
  for (let i = 1; i < line.length; i++) {
    if (remaining <= lengths[i - 1]) {
      const t = lengths[i - 1] ? remaining / lengths[i - 1] : 0
      return line[i - 1].map((value, axis) => value + t * (line[i][axis] - value))
    }
    remaining -= lengths[i - 1]
  }
  return line[0]
}

function lineFromOverpass(points) {
  return points?.filter(p => Number.isFinite(p.lon) && Number.isFinite(p.lat)).map(p => [p.lon, p.lat]) || []
}

export function pointOf(element) {
  if (element.type === 'node') return [element.lon, element.lat]
  if (element.center) return [element.center.lon, element.center.lat]
  const segments = element.type === 'way' ? [lineFromOverpass(element.geometry)] : (element.members || []).map(m => lineFromOverpass(m.geometry))
  const closed = line => line.length >= 4 && line[0][0] === line.at(-1)[0] && line[0][1] === line.at(-1)[1]
  const outer = element.type === 'relation'
    ? (element.members || []).filter(member => member.role === 'outer').map(member => lineFromOverpass(member.geometry)).find(closed)
    : segments.find(closed)
  if (outer) {
    const holes = element.type === 'relation'
      ? (element.members || []).filter(member => member.role === 'inner').map(member => lineFromOverpass(member.geometry)).filter(closed)
      : []
    return representativePoint([outer, ...holes])
  }
  const longest = segments.sort((a, b) => b.length - a.length)[0]
  return longest?.length ? pointOnLine(longest) : null
}

function mappedFeature(element, date, source) {
  const tags = element.tags || {}
  const category = categoryOf(tags)
  const name = tags.name || tags['name:en'] || tags['name:bn']
  const point = pointOf(element)
  if (!category || !name || !point?.every(Number.isFinite)) return null
  const id = `${element.type}/${element.id}`
  const address = Object.fromEntries(Object.entries(tags).filter(([key]) => key.startsWith('addr:')))
  return {
    type: 'Feature', id, geometry: { type: 'Point', coordinates: point },
    properties: {
      osmId: id, osmType: element.type, name,
      nameEn: tags['name:en'] || (/\p{Script=Latin}/u.test(tags.name || '') && !/\p{Script=Bengali}/u.test(tags.name || '') ? tags.name : null),
      nameBn: tags['name:bn'] || (/\p{Script=Bengali}/u.test(tags.name || '') ? tags.name : null),
      category, kind: (category === 'transport' && tags.amenity === 'ferry_terminal' ? tags.amenity : null) ||
        tags[Object.keys(categoryByKey).find(key => categoryByKey[key] === category && tags[key])] || tags.highway || null,
      address: Object.keys(address).length ? address : null,
      website: tags.website || tags['contact:website'] || null,
      phone: tags.phone || tags['contact:phone'] || null,
      openingHours: tags.opening_hours || null,
      source, retrievedAt: date,
    },
  }
}

function normalizeName(name) { return name.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') }

function sharesName(a, b) {
  const aliases = properties => [properties.name, properties.nameEn, properties.nameBn].filter(Boolean).map(normalizeName)
  return aliases(a).some(name => aliases(b).includes(name))
}

function encloses(element, point) {
  const segments = element.type === 'way' ? [lineFromOverpass(element.geometry)] :
    element.type === 'relation' ? (element.members || []).filter(member => member.role === 'outer').map(member => lineFromOverpass(member.geometry)) : []
  return segments.some(ring => ring.length >= 4 && ring[0][0] === ring.at(-1)[0] && ring[0][1] === ring.at(-1)[1] && inRing(point, ring))
}

export function collect(elements, coastlines, date, source = 'Overpass API / OpenStreetMap') {
  const polygons = coastlines.features.map(feature => feature.geometry.coordinates)
  const stats = { candidates: elements.length, outside: 0, invalidOrUntagged: 0, duplicateIds: 0, overlapping: 0 }
  const unique = new Map()
  const original = new Map()
  for (const element of elements) {
    const feature = mappedFeature(element, date, source)
    if (!feature) { stats.invalidOrUntagged++; continue }
    if (!polygons.some(polygon => inPolygon(feature.geometry.coordinates, polygon))) { stats.outside++; continue }
    if (unique.has(feature.id)) { stats.duplicateIds++; continue }
    unique.set(feature.id, feature)
    original.set(feature.id, element)
  }
  const features = []
  for (const feature of unique.values()) {
    const overlap = features.find(other => sharesName(other.properties, feature.properties) &&
      (other.properties.category === feature.properties.category ||
        ['building', 'place'].includes(other.properties.category) || ['building', 'place'].includes(feature.properties.category)) &&
      (distance(other.geometry.coordinates, feature.geometry.coordinates) <= 30 ||
        encloses(original.get(feature.id), other.geometry.coordinates) ||
        encloses(original.get(other.id), feature.geometry.coordinates)))
    if (overlap) {
      stats.overlapping++
      const oldScore = ['nameBn', 'nameEn', 'address', 'website', 'phone', 'openingHours'].filter(key => overlap.properties[key]).length
      const newScore = ['nameBn', 'nameEn', 'address', 'website', 'phone', 'openingHours'].filter(key => feature.properties[key]).length
      if (newScore > oldScore) features[features.indexOf(overlap)] = feature
    } else features.push(feature)
  }
  features.sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))
  return { features, stats }
}

async function main() {
  const coastlines = JSON.parse(await readFile(resolve(geography, 'boundaries.geojson'), 'utf8'))
  const date = new Date().toISOString().slice(0, 10)
  const args = process.argv.slice(2)
  const inputIndex = args.indexOf('--input')
  let payload
  if (inputIndex !== -1) payload = JSON.parse(await readFile(resolve(args[inputIndex + 1]), 'utf8'))
  else {
    const endpoint = process.env.OVERPASS_URL || 'https://lz4.overpass-api.de/api/interpreter'
    const response = await fetch(endpoint, { method: 'POST', body: query, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'User-Agent': 'DweepOne-POI-refresh/1.0 (offline editorial OpenStreetMap export)' }, signal: AbortSignal.timeout(120000) })
    if (!response.ok) throw new Error(`Overpass HTTP ${response.status}; existing dataset left untouched`)
    payload = await response.json()
  }
  if (!Array.isArray(payload.elements) || payload.remark) throw new Error(`Invalid/incomplete Overpass response: ${payload.remark || 'missing elements'}`)
  const { features, stats } = collect(payload.elements, coastlines, date)
  if (!features.length) throw new Error('No island POIs returned; existing dataset left untouched')
  const categories = Object.fromEntries([...new Set(features.map(f => f.properties.category))].sort().map(category => [category, features.filter(f => f.properties.category === category).length]))
  const collection = {
    type: 'FeatureCollection', features, attribution: '© OpenStreetMap contributors',
    sourceUrl: 'https://www.openstreetmap.org/copyright', license: 'ODbL 1.0',
    licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/', retrievedAt: date,
    retrieval: inputIndex !== -1 ? 'Overpass JSON import' : `Overpass API; bbox=${bbox.join(',')}; island coastline filter`,
    verification: 'Unverified OSM source data; individual existence, names and positions require review',
  }
  await writeFile(resolve(geography, 'pois.geojson'), `${JSON.stringify(collection)}\n`)
  console.log(JSON.stringify({ total: features.length, categories, stats, missing: {
    bengaliName: features.filter(f => !f.properties.nameBn).length,
    englishName: features.filter(f => !f.properties.nameEn).length,
    address: features.filter(f => !f.properties.address).length,
    website: features.filter(f => !f.properties.website).length,
    phone: features.filter(f => !f.properties.phone).length,
    openingHours: features.filter(f => !f.properties.openingHours).length,
  } }, null, 2))
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch(error => { console.error(error); process.exitCode = 1 })
