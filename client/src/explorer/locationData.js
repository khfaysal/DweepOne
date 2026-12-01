import { CATEGORY_BY_ID, LOCATION_CATEGORIES } from './locationCategories.js'
import { loadGeographyManifest, loadGeoJsonLayer } from './geographicData.js'

export function safeLocationUrl(value) {
  if (typeof value !== 'string' || /[\s\\]/.test(value)) return null
  if (/^#\//.test(value) || /^\/(?!\/)/.test(value)) return value
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? value : null } catch { return null }
}

// This is the frontend contract. A future API adapter must return the same shape.
export function validateLocation(location) {
  if (!location || typeof location.id !== 'string' || !location.id || !CATEGORY_BY_ID[location.category] || typeof location.name !== 'string' || !location.name.trim() || typeof location.description !== 'string') throw new Error('Invalid location record')
  const { longitude, latitude } = location.coordinates || {}
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || longitude < 92.30 || longitude > 92.35 || latitude < 20.56 || latitude > 20.65) throw new Error(`Location ${location.id} is outside the island review area`)
  if (!['verified', 'development'].includes(location.verification?.status) || !location.verification.note) throw new Error(`Missing verification status for ${location.id}`)
  if (location.verification.status === 'verified' && (!location.verification.reviewedAt || !location.verification.source)) throw new Error(`Missing verification evidence for ${location.id}`)
  if (!location.source?.label || !safeLocationUrl(location.source.url) || !safeLocationUrl(location.detailsUrl)) throw new Error(`Missing location source/details for ${location.id}`)
  if (!Array.isArray(location.images) || location.images.some(image => !safeLocationUrl(image.src) || typeof image.alt !== 'string' || !image.credit)) throw new Error(`Invalid location images for ${location.id}`)
  if (!Array.isArray(location.restrictions) || location.restrictions.some(item => typeof item !== 'string')) throw new Error(`Invalid location restrictions for ${location.id}`)
  if (location.reservation && (location.reservation.supported !== true || !safeLocationUrl(location.reservation.url))) throw new Error(`Invalid reservation action for ${location.id}`)
  return location
}

export function bookingAction(location) {
  return location.verification.status === 'verified' && location.reservation?.supported === true
    ? safeLocationUrl(location.reservation.url) : null
}

export function coordinateText({ latitude, longitude }) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error('Invalid map coordinates')
  return `${latitude}, ${longitude}`
}

export async function copyCoordinates(coordinates, clipboard = globalThis.navigator?.clipboard) {
  if (!clipboard?.writeText) throw new Error('Clipboard is unavailable')
  const text = coordinateText(coordinates)
  await clipboard.writeText(text)
  return text
}

function insideRing([x, y], ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

export function representativePoint(geometry) {
  if (geometry.type === 'Point') return geometry.coordinates
  if (geometry.type !== 'Polygon') throw new Error('Locations require Point or Polygon geometry')
  const [ring, ...holes] = geometry.coordinates
  const vertices = ring.slice(0, -1)
  const mean = vertices.reduce((sum, point) => [sum[0] + point[0] / vertices.length, sum[1] + point[1] / vertices.length], [0, 0])
  // Avoid placing a marker in the hole/outside a concave area. Boundary anchor is approximate.
  return insideRing(mean, ring) && !holes.some(hole => insideRing(mean, hole)) ? mean : ring[0]
}

export function locationFromOsm(feature, category, manifest) {
  if (category === 'lodging') {
    if (feature.properties.kind === 'hotel') category = 'hotels'
    else if (feature.properties.kind === 'resort') category = 'resorts'
  }
  const [longitude, latitude] = representativePoint(feature.geometry)
  const kind = feature.properties.kind?.replaceAll('_', ' ') || CATEGORY_BY_ID[category].singular.toLowerCase()
  const url = `https://www.openstreetmap.org/${feature.id}`
  return validateLocation({
    id: `osm:${feature.id}`, name: feature.properties.name || `Unnamed ${kind}`,
    category, coordinates: { longitude, latitude },
    description: `Recorded as ${kind} in the OpenStreetMap extract dated ${manifest.retrievedAt}. This development preview has not independently verified the location, name or current operating status.`,
    verification: { status: 'development', note: 'Development data · OSM record, not independently verified.' },
    source: { label: 'OpenStreetMap contributors', url, retrievedAt: manifest.retrievedAt },
    detailsUrl: url, detailsLabel: 'View OpenStreetMap details',
    images: [], reservation: null, restrictions: [],
    positionNote: feature.geometry.type === 'Polygon' ? 'Approximate marker for a mapped area; not a verified entrance.' : 'OSM mapped point; position not independently verified.',
  })
}

// Editorial OSM extract remains available for geography review, never as a public POI fallback.
export async function loadSnapshotLocations({ baseUrl = '/', signal, fetcher = fetch } = {}) {
  const manifest = await loadGeographyManifest(baseUrl, { signal, fetcher })
  const layers = manifest.layers.filter(layer => CATEGORY_BY_ID[layer.id])
  const results = await Promise.allSettled(layers.map(async layer => {
    const collection = await loadGeoJsonLayer(baseUrl, layer, { signal, fetcher })
    return collection.features.map(feature => locationFromOsm(feature, layer.id, manifest))
  }))
  if (signal?.aborted) throw new DOMException('Location request cancelled', 'AbortError')
  if (results.length && results.every(result => result.status === 'rejected')) throw new Error('No location categories could load')
  const locations = [], issues = [], ids = new Set()
  results.forEach((result, index) => {
    if (result.status === 'rejected') { issues.push({ category: layers[index].id, message: `${layers[index].label} could not load.` }); return }
    for (const location of result.value) {
      if (ids.has(location.id)) continue
      ids.add(location.id)
      locations.push(location)
    }
  })
  return { locations, issues, retrievedAt: manifest.retrievedAt, sourceLabel: manifest.source, datasetStatus: 'development' }
}

export async function loadLocations({ signal, fetcher = fetch } = {}) {
  const response = await fetcher('/api/places', { signal })
  if (signal?.aborted) throw new DOMException('Location request cancelled', 'AbortError')
  if (!response.ok) throw new Error(`Location API returned HTTP ${response.status}`)
  const data = await response.json()
  if (!Array.isArray(data?.locations) || data.locations.length > 100) throw new Error('Invalid public location response')
  const locations = data.locations.map(validateLocation)
  if (locations.some(location => location.verification.status !== 'verified')) throw new Error('Unreviewed location in public response')
  return { locations, issues: [], datasetStatus: 'reviewed', limited: data.limited === true }
}

const searchable = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim()
export function filterLocations(locations, query = '', category = 'all') {
  const terms = searchable(query).split(/\s+/).filter(Boolean)
  return locations.filter(location => {
    if (category !== 'all' && location.category !== category) return false
    const categoryInfo = CATEGORY_BY_ID[location.category]
    const text = searchable(`${location.name} ${location.nameEn || ''} ${location.nameBn || ''} ${categoryInfo.label} ${categoryInfo.shortLabel} ${categoryInfo.singular}`)
    return terms.every(term => text.includes(term))
  }).sort((a, b) => a.name.localeCompare(b.name))
}

export function locationCounts(locations) {
  return Object.fromEntries(LOCATION_CATEGORIES.map(category => [category.id, locations.filter(location => location.category === category.id).length]))
}
