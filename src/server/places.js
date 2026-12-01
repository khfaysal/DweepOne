import { CATEGORY_BY_ID } from '../shared/locationCategories.js'
import { collection } from './database.js'
import { HttpError, textField } from './http.js'
import { businesses, id } from './platform.js'

const AREA = { west: 92.30, east: 92.35, south: 20.56, north: 20.65 }
const publicFields = { name: 1, category: 1, description: 1, geometry: 1, positionNote: 1,
  source: 1, verification: 1, images: 1, restrictions: 1, scuba: 1, businessId: 1,
  createdAt: 1, updatedAt: 1, reviewedAt: 1 }

export const places = () => collection('places', [
  { key: { geometry: '2dsphere' } },
  { key: { status: 1, _id: 1 } },
  { key: { businessId: 1 }, unique: true, partialFilterExpression: { businessId: { $exists: true } } },
])

function httpsUrl(value, label) {
  if (typeof value !== 'string' || /[\s\\]/.test(value)) throw new HttpError(400, `Enter a valid ${label}.`)
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password && value.length <= 1000) return value
  } catch { /* reported below */ }
  throw new HttpError(400, `Enter a valid ${label}.`)
}

function dateField(value, label) {
  const parsed = typeof value === 'string' ? new Date(value + 'T00:00:00Z') : new Date(NaN)
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== value || value > new Date().toISOString().slice(0, 10)) {
    throw new HttpError(400, `Enter a valid ${label}.`)
  }
  return value
}

export function pointGeometry(value) {
  const pair = value?.type === 'Point' && value.coordinates
  if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isFinite)) throw new HttpError(400, 'Use a GeoJSON Point with [longitude, latitude].')
  const [longitude, latitude] = pair
  if (longitude < AREA.west || longitude > AREA.east || latitude < AREA.south || latitude > AREA.north) {
    throw new HttpError(400, 'The point is outside the island review area. Check coordinate order.')
  }
  return { type: 'Point', coordinates: [longitude, latitude] }
}

function stringList(value, label, maxItems, maxLength) {
  if (!Array.isArray(value) || value.length > maxItems) throw new HttpError(400, `Enter valid ${label}.`)
  return value.map(item => textField(item, label, maxLength))
}

export function placeFields(input) {
  if (!input || !CATEGORY_BY_ID[input.category]) throw new HttpError(400, 'Choose a place category.')
  const category = input.category
  const source = { label: textField(input.source?.label, 'source name', 120),
    url: httpsUrl(input.source?.url, 'source URL'), observedAt: dateField(input.source?.observedAt, 'source date') }
  const images = input.images === undefined ? [] : input.images
  if (!Array.isArray(images) || images.length > 4) throw new HttpError(400, 'Choose up to four reviewed images.')
  const fields = {
    name: textField(input.name, 'place name', 120), category,
    description: textField(input.description, 'description', 1500),
    geometry: pointGeometry(input.geometry),
    positionNote: textField(input.positionNote, 'position accuracy note', 300),
    source,
    images: images.map(image => ({ src: httpsUrl(image?.src, 'image URL'),
      alt: textField(image?.alt, 'image description', 200), credit: textField(image?.credit, 'image credit', 200) })),
    restrictions: stringList(input.restrictions || [], 'access conditions', 10, 300),
  }
  if (category === 'scuba') {
    if (!input.businessId) throw new HttpError(400, 'Scuba places require an approved operator business.')
    fields.scuba = {
      operatorName: textField(input.scuba?.operatorName, 'operator name', 120),
      operatorEvidence: textField(input.scuba?.operatorEvidence, 'operator verification evidence', 500),
      eligibility: stringList(input.scuba?.eligibility, 'scuba eligibility conditions', 8, 300),
      eligibilitySourceUrl: httpsUrl(input.scuba?.eligibilitySourceUrl, 'scuba eligibility source'),
    }
    if (!fields.scuba.eligibility.length) throw new HttpError(400, 'Add scuba eligibility conditions.')
  }
  if (input.businessId) fields.businessId = id(input.businessId)
  return fields
}

export function permitPlaceReviewer(user) {
  if (user?.role !== 'super_admin' || !['owner', 'reviewer'].includes(user.access)) {
    throw new HttpError(403, 'Geography review permission required.')
  }
}

export function permitPlaceOwner(user, business) {
  if (user?.role !== 'vendor' || business?.ownerId?.toString() !== user.id) {
    throw new HttpError(403, 'Only the business owner may submit this location.')
  }
  if (business.status !== 'approved') throw new HttpError(409, 'Approve the business before submitting its location.')
}

export function permitBusinessPlaceCategory(business, category) {
  const allowed = { hotel: ['hotels', 'resorts', 'lodging'], restaurant: ['restaurants'],
    other: ['attractions', 'ferries', 'scuba', 'rentals'] }
  if (business && !allowed[business.category]?.includes(category)) {
    throw new HttpError(400, 'This place category does not match the business type.')
  }
}

export function reviewPlace(place, business, reviewer, input) {
  permitPlaceReviewer(reviewer)
  placeFields({ ...place, businessId: place.businessId?.toString() })
  if (!['pending', 'changes_requested', 'suspended'].includes(place.status)) throw new HttpError(409, 'This place is not awaiting review.')
  if (input.verified !== true || (place.businessId && !business) || (business && business.status !== 'approved')) {
    throw new HttpError(409, 'Verification and an approved linked business are required.')
  }
  permitBusinessPlaceCategory(business, place.category)
  if (place.category === 'scuba' && (!business || !place.scuba?.operatorEvidence || !place.scuba?.eligibility?.length)) {
    throw new HttpError(409, 'Verify the scuba operator and eligibility before publishing.')
  }
  const note = textField(input.note, 'verification note', 500)
  const accuracy = input.positionAccuracy
  if (!['approximate', 'field_checked', 'surveyed'].includes(accuracy)) throw new HttpError(400, 'Choose a position accuracy label.')
  const now = new Date()
  return { status: 'approved', reviewedAt: now, updatedAt: now,
    verification: { status: 'verified', note, source: place.source.url, reviewedAt: now.toISOString().slice(0, 10),
      reviewedBy: id(reviewer.id), positionAccuracy: accuracy } }
}

function publicPlace(place, business) {
  const location = { id: place._id.toString(), name: place.name, category: place.category,
    description: place.description, coordinates: { longitude: place.geometry.coordinates[0], latitude: place.geometry.coordinates[1] },
    positionNote: place.positionNote, source: { label: place.source.label, url: place.source.url, retrievedAt: place.source.observedAt },
    verification: { status: 'verified', note: place.verification.note, source: place.verification.source,
      reviewedAt: place.verification.reviewedAt, positionAccuracy: place.verification.positionAccuracy },
    images: place.images || [], restrictions: place.restrictions || [],
    detailsUrl: business ? `#/business/${place._id}` : place.source.url,
    detailsLabel: business ? 'View approved business details' : 'View source details', reservation: null,
  }
  if (place.category === 'scuba') location.scuba = { operatorName: place.scuba.operatorName,
    eligibility: place.scuba.eligibility, eligibilitySourceUrl: place.scuba.eligibilitySourceUrl,
    note: 'Provider review is required before a dive; this listing does not grant diving clearance.' }
  return location
}

function publishable(place) {
  if (place.verification?.status !== 'verified' || !/^\d{4}-\d{2}-\d{2}$/.test(place.verification.reviewedAt || '')) return false
  try { placeFields({ ...place, businessId: place.businessId?.toString() }); return true } catch { return false }
}

export async function publicPlaces({ placeTable = null, businessTable = null } = {}) {
  placeTable ||= await places()
  businessTable ||= await businesses()
  const records = await placeTable.find({ status: 'approved' }, { projection: publicFields }).sort({ _id: 1 }).limit(501).toArray()
  const linked = records.map(record => record.businessId).filter(Boolean)
  const approved = linked.length ? await businessTable.find({ _id: { $in: linked }, status: 'approved' },
    { projection: { name: 1, category: 1, description: 1, location: 1 } }).toArray() : []
  const byId = new Map(approved.map(business => [business._id.toString(), business]))
  const locations = records.filter(place => publishable(place) &&
    (!place.businessId || byId.has(place.businessId.toString()))).slice(0, 100).map(place => publicPlace(place, place.businessId && byId.get(place.businessId.toString())))
  return { locations, issues: [], datasetStatus: 'reviewed', limited: records.length > 500 }
}

export async function publicPlaceDetails(value, { placeTable = null, businessTable = null } = {}) {
  const placeId = id(value)
  placeTable ||= await places()
  businessTable ||= await businesses()
  const place = await placeTable.findOne({ _id: placeId, status: 'approved', 'verification.status': 'verified' }, { projection: publicFields })
  if (!place || !publishable(place)) throw new HttpError(404, 'Place not found.')
  const business = place.businessId ? await businessTable.findOne({ _id: place.businessId, status: 'approved' },
    { projection: { name: 1, category: 1, description: 1, location: 1 } }) : null
  if (place.businessId && !business) throw new HttpError(404, 'Place not found.')
  return { location: publicPlace(place, business), business: business ? {
    id: business._id.toString(), name: business.name, category: business.category,
    description: business.description, location: business.location,
  } : null }
}
