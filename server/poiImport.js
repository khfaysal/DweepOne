import { HttpError, textField } from './http.js'
import { dateField, findDuplicatePlace, osmSourceId, pointGeometry } from './places.js'

const categories = new Set(['tourism', 'amenity', 'shop', 'leisure', 'historic', 'natural', 'place', 'building', 'office', 'transport'])

function optional(value, label, max) {
  return value === null || value === undefined || value === '' ? undefined : textField(value, label, max)
}

export function importedPoi(feature) {
  if (feature?.type !== 'Feature' || !/^(node|way|relation)\/\d+$/.test(feature.id || '') ||
      feature.properties?.osmId !== feature.id || feature.properties.osmType !== feature.id.split('/')[0] ||
      !categories.has(feature.properties.category)) throw new HttpError(400, 'Invalid OSM POI feature.')
  const props = feature.properties
  const retrievedAt = dateField(props.retrievedAt, 'POI retrieval date')
  const address = props.address
  if (address !== null && address !== undefined && (typeof address !== 'object' || Array.isArray(address) || Object.keys(address).length > 12 ||
      Object.entries(address).some(([key, value]) => !/^addr:[a-z_]+$/i.test(key) || typeof value !== 'string' || !value.trim() || value.length > 150))) {
    throw new HttpError(400, 'Invalid OSM POI address.')
  }
  const website = optional(props.website, 'website', 1000)
  if (website) {
    try { const url = new URL(website); if (/[\s\\]/.test(website) || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw Error() }
    catch { throw new HttpError(400, 'Invalid OSM POI website.') }
  }
  const sourceId = feature.id
  const source = { label: 'OpenStreetMap contributors', url: `https://www.openstreetmap.org/${sourceId}`, observedAt: retrievedAt }
  if (osmSourceId(source.url) !== sourceId) throw new HttpError(400, 'Invalid OSM source ID.')
  const raw = {
    name: textField(props.name, 'POI name', 120),
    nameEn: optional(props.nameEn, 'English name', 120), nameBn: optional(props.nameBn, 'Bengali name', 120),
    osmCategory: props.category, kind: optional(props.kind, 'OSM kind', 100),
    geometry: pointGeometry(feature.geometry), source,
    address: address || undefined, website,
    phone: optional(props.phone, 'phone', 80), openingHours: optional(props.openingHours, 'opening hours', 250),
  }
  const snapshot = Object.fromEntries(Object.entries(raw).filter(([, value]) => value !== undefined))
  return { sourceId, ...snapshot, sourceSnapshot: { ...snapshot, retrievedAt } }
}

export function validatePoiCollection(collection) {
  if (collection?.type !== 'FeatureCollection' || !Array.isArray(collection.features) ||
      collection.license !== 'ODbL 1.0' || !/OpenStreetMap contributors/.test(collection.attribution || '') ||
      collection.features.length > 10000) throw new HttpError(400, 'Expected an attributed OSM POI GeoJSON collection.')
  dateField(collection.retrievedAt, 'collection retrieval date')
  const ids = new Set()
  return collection.features.map(feature => {
    const item = importedPoi(feature)
    if (ids.has(item.sourceId) || item.source.observedAt !== collection.retrievedAt) throw new HttpError(400, 'Duplicate or inconsistent OSM POI source.')
    ids.add(item.sourceId)
    return item
  })
}

export async function syncImportedPois(collection, { table, apply = false, now = new Date() }) {
  const entries = validatePoiCollection(collection)
  const report = { candidates: entries.length, inserted: 0, updated: 0, protected: 0, overlaps: 0, conflicts: 0, applied: apply }
  for (const item of entries) {
    const existing = await table.findOne({ sourceId: item.sourceId })
    if (existing) {
      if (existing.origin !== 'osm' || existing.status !== 'imported' || existing.businessId) { report.protected++; continue }
      if (!apply) { report.updated++; continue }
      const unset = Object.fromEntries(['nameEn', 'nameBn', 'kind', 'address', 'website', 'phone', 'openingHours']
        .filter(key => item[key] === undefined).map(key => [key, '']))
      const result = await table.updateOne({ _id: existing._id, sourceId: item.sourceId, status: 'imported', revision: existing.revision },
        { $set: { ...item, updatedAt: now }, ...(Object.keys(unset).length ? { $unset: unset } : {}), $inc: { revision: 1 } })
      if (result.matchedCount) report.updated++
      else report.conflicts++
      continue
    }
    const duplicate = await findDuplicatePlace(table, item)
    if (duplicate) { report.overlaps++; continue }
    if (!apply) { report.inserted++; continue }
    const record = { ...item, origin: 'osm', status: 'imported',
      verification: { status: 'unverified', note: 'Imported OSM source; awaiting review.' },
      images: [], restrictions: [], revision: 0, createdAt: now, updatedAt: now }
    try { await table.insertOne(record); report.inserted++ }
    catch (error) { if (error.code === 11000) report.conflicts++; else throw error }
  }
  return report
}
