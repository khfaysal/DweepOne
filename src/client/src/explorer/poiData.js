import { validateGeoJson } from './geographicData.js'

export const POI_CATEGORIES = Object.freeze([
  { id: 'osm:tourism', label: 'Tourism', shortLabel: 'Tourism', icon: 'hotel', color: '#d4b7e7' },
  { id: 'osm:amenity', label: 'Amenities', shortLabel: 'Amenities', icon: 'shop', color: '#f3b396' },
  { id: 'osm:shop', label: 'Shops', shortLabel: 'Shops', icon: 'shop', color: '#dfbd8f' },
  { id: 'osm:leisure', label: 'Leisure', shortLabel: 'Leisure', icon: 'cottage', color: '#b5dfb5' },
  { id: 'osm:historic', label: 'Historic sites', shortLabel: 'Historic', icon: 'explore', color: '#e7c38f' },
  { id: 'osm:natural', label: 'Natural places', shortLabel: 'Nature', icon: 'nature', color: '#a8dfbc' },
  { id: 'osm:place', label: 'Island places', shortLabel: 'Places', icon: 'island', color: '#f4cb78' },
  { id: 'osm:building', label: 'Named buildings', shortLabel: 'Buildings', icon: 'hotel', color: '#a9d0e0' },
  { id: 'osm:office', label: 'Offices', shortLabel: 'Offices', icon: 'essential', color: '#c6c9e8' },
  { id: 'osm:transport', label: 'Transport', shortLabel: 'Transport', icon: 'ship', color: '#9edbf0' },
])
export const POI_CATEGORY_BY_ID = Object.fromEntries(POI_CATEGORIES.map(category => [category.id, category]))

const searchable = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim()

export function poiPriority(properties) {
  if (properties.kind === 'island' || (properties.category === 'natural' && properties.kind === 'coastline')) return 3
  if (properties.kind === 'beach' || properties.kind === 'viewpoint' || properties.kind === 'village' || /lighthouse/i.test(properties.nameEn || '')) return 2
  return 1
}

export function mappedPlaceCategory(poi) {
  const { category, kind } = poi
  if (category === 'tourism') {
    if (kind === 'hotel') return 'hotels'
    if (kind === 'resort') return 'resorts'
    if (['guest_house', 'hostel', 'motel'].includes(kind)) return 'lodging'
    if (kind === 'viewpoint' || kind === 'attraction') return 'attractions'
  }
  if (category === 'amenity') {
    if (['restaurant', 'cafe', 'fast_food'].includes(kind)) return 'restaurants'
    if (['clinic', 'hospital', 'pharmacy', 'doctors', 'police', 'fire_station'].includes(kind)) return 'emergency'
    if (kind === 'ferry_terminal') return 'ferries'
  }
  if (category === 'leisure' && ['resort', 'beach_resort'].includes(kind)) return 'resorts'
  if (category === 'natural' && kind === 'beach') return 'beaches'
  if (category === 'place' && kind === 'island') return 'attractions'
  if (category === 'transport') return 'ferries'
  return null
}

export function displayPoiName(poi, language = 'en') {
  return (language === 'bn' ? poi.nameBn || poi.nameEn : poi.nameEn || poi.nameBn) || poi.name
}

export function poiAddress(address) {
  if (!address || typeof address !== 'object') return null
  if (typeof address['addr:full'] === 'string' && address['addr:full'].trim()) return address['addr:full'].trim()
  const fields = ['addr:housenumber', 'addr:street', 'addr:place', 'addr:city', 'addr:district', 'addr:postcode']
  const parts = fields.map(key => address[key]).filter(value => typeof value === 'string' && value.trim())
  return parts.length ? parts.join(', ') : null
}

export function filterPois(pois, query = '', category = 'all') {
  const terms = searchable(query).split(/\s+/).filter(Boolean)
  return pois.filter(poi => {
    if (category !== 'all' && poi.category !== category && poi.placeCategory !== category) return false
    const poiCategory = POI_CATEGORY_BY_ID[poi.category]
    const text = searchable(`${poi.name} ${poi.nameEn || ''} ${poi.nameBn || ''} ${poi.kind || ''} ${poiCategory.label} ${poiCategory.shortLabel} ${poi.placeCategory || ''}`)
    return terms.every(term => text.includes(term))
  })
}

export function withoutApprovedDuplicates(pois, approved) {
  const ids = new Set(approved.map(place => place.osmId || place.source?.url?.match(/openstreetmap\.org\/(node|way|relation)\/(\d+)/)?.slice(1).join('/')).filter(Boolean))
  const near = (a, b) => Math.hypot((a.longitude - b.longitude) * 104000, (a.latitude - b.latitude) * 111000)
  return pois.filter(poi => !ids.has(poi.osmId) && !approved.some(place =>
    searchable(place.name) === searchable(poi.nameEn || poi.name) && near(place.coordinates, poi.coordinates) < 30))
}

export async function loadPoiDataset({ baseUrl = '/', signal, fetcher = fetch } = {}) {
  const response = await fetcher(`${baseUrl}geography/pois.geojson`, { signal })
  if (signal?.aborted) throw new DOMException('POI request cancelled', 'AbortError')
  if (!response.ok) throw new Error(`POI dataset returned HTTP ${response.status}`)
  const collection = validateGeoJson(await response.json(), 'Island POIs')
  if (collection.license !== 'ODbL 1.0' || !/OpenStreetMap contributors/.test(collection.attribution || '') || !/^\d{4}-\d{2}-\d{2}$/.test(collection.retrievedAt || '')) throw new Error('POI dataset provenance is missing')
  const locations = collection.features.map(feature => {
    const props = feature.properties
    if (!POI_CATEGORY_BY_ID[`osm:${props.category}`] || !props.name || props.osmId !== feature.id || props.osmType !== feature.id.split('/')[0] || !/^\d{4}-\d{2}-\d{2}$/.test(props.retrievedAt || '')) throw new Error(`Invalid POI ${feature.id}`)
    const [longitude, latitude] = feature.geometry.coordinates
    if (feature.geometry.type !== 'Point') throw new Error(`POI ${feature.id} needs a label point`)
    const poi = {
      id: `poi:${feature.id}`, osmId: feature.id, osmPoi: true,
      name: props.name, nameEn: props.nameEn, nameBn: props.nameBn,
      category: `osm:${props.category}`, kind: props.kind,
      coordinates: { longitude, latitude }, priority: poiPriority(props),
      source: { label: 'OpenStreetMap contributors', url: `https://www.openstreetmap.org/${feature.id}`, retrievedAt: props.retrievedAt },
      verification: { status: 'development', note: 'OSM source data; individual place unverified.' },
      address: props.address, website: props.website, phone: props.phone, openingHours: props.openingHours,
    }
    poi.placeCategory = mappedPlaceCategory({ category: props.category, kind: props.kind })
    return poi
  })
  return { locations, retrievedAt: collection.retrievedAt }
}
