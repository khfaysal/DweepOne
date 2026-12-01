import { BUILDINGS } from './buildingConfig.js'
import { validateGeoJson } from './geographicData.js'

export function metres(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : null
  if (typeof value !== 'string') return null
  const match = value.trim().match(/^(\d+(?:\.\d+)?)\s*(m|ft|')?$/i)
  return match ? metres(Number(match[1]) * (/ft|'/i.test(match[2] || '') ? 0.3048 : 1)) : null
}

export function buildingHeight(properties, config = BUILDINGS) {
  const reviewed = properties.heightReview
  const measured = metres(reviewed?.metres)
  if (reviewed?.status === 'verified' && reviewed.source && reviewed.reviewedBy && reviewed.reviewedAt && measured && measured <= config.maxHeight) {
    const surveyed = reviewed.method === 'survey'
    return { height: measured, kind: 'verified', label: surveyed ? 'Surveyed height' : 'Verified height', source: reviewed.source }
  }
  const tagged = metres(properties.height)
  if (tagged && tagged <= config.maxHeight) return { height: tagged, kind: 'tagged', label: 'OSM tagged height · unverified', source: 'OSM height tag' }
  const levels = Number(properties['building:levels'])
  if (Number.isFinite(levels) && levels > 0 && levels <= config.maxHeight / config.metresPerLevel) {
    return { height: levels * config.metresPerLevel, kind: 'estimated', label: `Estimated height · ${levels} levels × ${config.metresPerLevel} m`, source: 'OSM building:levels' }
  }
  return { height: config.defaultHeight, kind: 'estimated', label: `Illustrative height · ${config.defaultHeight} m assumed; floors unknown`, source: 'Display assumption' }
}

export function boundsOf(feature) {
  const points = feature.geometry.type === 'Point' ? [feature.geometry.coordinates] : feature.geometry.coordinates.flat(feature.geometry.type === 'Polygon' ? 1 : 0)
  return points.reduce((b, [x, y]) => ({ west: Math.min(b.west, x), south: Math.min(b.south, y), east: Math.max(b.east, x), north: Math.max(b.north, y) }),
    { west: Infinity, south: Infinity, east: -Infinity, north: -Infinity })
}

export function overlaps(a, b) {
  return a.west <= b.east && a.east >= b.west && a.south <= b.north && a.north >= b.south
}

export function replacedByModel(feature, models) {
  return models.some(model => model.replacesOsmIds?.includes(feature.id) || (model.exclusionBounds && overlaps(boundsOf(feature), model.exclusionBounds)))
}

// Canonical ring keys detect the same footprint with a different start vertex/winding/ID.
function ringKey(ring) {
  const points = ring.slice(0, -1).map(p => p.join(','))
  const rotations = list => list.map((_, i) => [...list.slice(i), ...list.slice(0, i)].join(';'))
  return [...rotations(points), ...rotations([...points].reverse())].sort()[0]
}

export function prepareBuildings(collection, config = BUILDINGS) {
  validateGeoJson(collection, '3D buildings')
  if (collection.features.length > config.maxFeatures) throw new Error(`Building budget exceeded (${config.maxFeatures}); review and split the dataset`)
  const seen = new Set()
  return collection.features.filter(feature => {
    if (feature.geometry.type !== 'Polygon') return false
    const key = feature.geometry.coordinates.map(ringKey).sort().join('|')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).map(feature => ({ ...feature, heightInfo: buildingHeight(feature.properties, config) }))
}
