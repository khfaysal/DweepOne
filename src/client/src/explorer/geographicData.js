const AREA = { west: 92.30, south: 20.56, east: 92.35, north: 20.65 }
const styles = new Set(['boundary', 'line', 'area', 'place'])

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function fail(context, message) { throw new Error(`${context}: ${message}`) }

function position(value, context) {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(Number.isFinite)) fail(context, 'expected a [longitude, latitude] pair')
  const [longitude, latitude] = value
  if (longitude < AREA.west || longitude > AREA.east || latitude < AREA.south || latitude > AREA.north) {
    fail(context, `coordinate outside the island review area: ${longitude}, ${latitude}; check longitude/latitude order and unrelated features`)
  }
}

function line(value, context, minimum) {
  if (!Array.isArray(value) || value.length < minimum) fail(context, `line requires at least ${minimum} positions`)
  value.forEach((item, index) => position(item, `${context}[${index}]`))
  if (new Set(value.map(item => item.join(','))).size < (minimum === 4 ? 3 : 2)) fail(context, 'degenerate line')
}

function ring(value, context) {
  line(value, context, 4)
  if (value[0][0] !== value.at(-1)[0] || value[0][1] !== value.at(-1)[1]) fail(context, 'polygon ring is not closed')
}

export function validateGeoJson(collection, context = 'GeoJSON') {
  if (!isObject(collection) || collection.type !== 'FeatureCollection' || !Array.isArray(collection.features)) fail(context, 'expected a FeatureCollection')
  const ids = new Set()
  collection.features.forEach((feature, index) => {
    const at = `${context} feature ${index}`
    if (!isObject(feature) || feature.type !== 'Feature' || !isObject(feature.geometry) || !isObject(feature.properties)) fail(at, 'malformed Feature')
    if (typeof feature.id !== 'string' || !/^(node|way|relation)\/\d+$/.test(feature.id)) fail(at, 'missing OSM feature ID')
    if (ids.has(feature.id)) fail(at, `duplicate ${feature.id}`)
    ids.add(feature.id)
    if (feature.properties.osmId !== feature.id) fail(at, 'OSM ID mismatch')
    const { type, coordinates } = feature.geometry
    if (type === 'Point') position(coordinates, at)
    else if (type === 'LineString') line(coordinates, at, 2)
    else if (type === 'Polygon') {
      if (!Array.isArray(coordinates) || !coordinates.length) fail(at, 'polygon has no rings')
      coordinates.forEach((item, ringIndex) => ring(item, `${at} ring ${ringIndex}`))
    } else fail(at, `unsupported geometry ${type}`)
  })
  return collection
}

export function validateGeographyManifest(manifest) {
  if (!isObject(manifest) || manifest.version !== 1 || !Array.isArray(manifest.layers)) fail('Geography manifest', 'unsupported format')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(manifest.retrievedAt || '')) fail('Geography manifest', 'missing retrieval date')
  if (!manifest.source || !manifest.sourceUrl || !manifest.license || !manifest.licenseUrl || !manifest.verification) fail('Geography manifest', 'missing provenance')
  const ids = new Set()
  manifest.layers.forEach(layer => {
    if (!isObject(layer) || typeof layer.id !== 'string' || !/^[a-z-]+$/.test(layer.id) || ids.has(layer.id)) fail('Geography manifest', 'invalid or duplicate layer ID')
    ids.add(layer.id)
    if (!layer.label || layer.file !== `${layer.id}.geojson` || typeof layer.visible !== 'boolean' || !styles.has(layer.style) || !/^#[0-9a-fA-F]{6}$/.test(layer.color || '')) fail('Geography manifest', `invalid layer ${layer.id}`)
  })
  return manifest
}

async function fetchJson(url, { signal, fetcher = fetch } = {}) {
  let response
  try { response = await fetcher(url, { signal }) }
  catch (error) { throw new Error(`Could not fetch ${url}: ${error.message}`) }
  if (!response.ok) throw new Error(`Could not fetch ${url}: HTTP ${response.status}`)
  try { return await response.json() }
  catch { throw new Error(`Invalid JSON in ${url}`) }
}

export async function loadGeographyManifest(baseUrl, options) {
  const url = `${baseUrl}geography/manifest.json`
  return validateGeographyManifest(await fetchJson(url, options))
}

export async function loadGeoJsonLayer(baseUrl, layer, options) {
  const url = `${baseUrl}geography/${layer.file}`
  return validateGeoJson(await fetchJson(url, options), layer.label)
}
