import assert from 'node:assert/strict'
import test from 'node:test'
import { ObjectId } from 'mongodb'
import publicApi from '../api/places.js'
import vendorApi from '../api/vendor-places.js'
import adminApi from '../api/admin-places.js'
import { permitBusinessPlaceCategory, permitPlaceOwner, permitPlaceReviewer, placeFields, pointGeometry,
  publicPlaceDetails, publicPlaces, reviewPlace } from '../src/server/places.js'
import { bookingAction } from '../src/client/src/explorer/locationData.js'
import { call, post } from './api-client.js'

const businessId = new ObjectId()
const placeId = new ObjectId()
const reviewerId = new ObjectId()
const ownerId = new ObjectId()
const input = {
  name: 'Reviewed test place', category: 'hotels', description: 'Test listing',
  geometry: { type: 'Point', coordinates: [92.32, 20.62] },
  positionNote: 'Position checked against source map',
  source: { label: 'Test source', url: 'https://example.org/place', observedAt: '2026-11-25' },
  images: [], restrictions: [], businessId: businessId.toString(),
}
const reviewer = { id: reviewerId.toString(), role: 'super_admin', access: 'reviewer' }
const business = { _id: businessId, ownerId, status: 'approved', category: 'hotel',
  name: 'Test hotel', description: 'Test rooms', location: 'South village' }

test('GeoJSON points, island bounds, provenance dates and categories are validated', () => {
  assert.deepEqual(pointGeometry(input.geometry).coordinates, [92.32, 20.62])
  assert.equal(placeFields(input).businessId.toString(), businessId.toString())
  for (const geometry of [
    { type: 'Point', coordinates: [20.62, 92.32] }, { type: 'Point', coordinates: [92.32] },
    { type: 'Polygon', coordinates: [92.32, 20.62] }, { type: 'Point', coordinates: [NaN, 20.62] },
  ]) assert.throws(() => placeFields({ ...input, geometry }), { status: 400 })
  for (const source of [{ ...input.source, url: 'http://example.org/place' },
    { ...input.source, observedAt: '2026-02-30' }, { ...input.source, observedAt: '2030-01-01' }]) {
    assert.throws(() => placeFields({ ...input, source }), { status: 400 })
  }
  assert.throws(() => placeFields({ ...input, category: 'unknown' }), { status: 400 })
  assert.throws(() => placeFields({ ...input, category: 'scuba' }), { status: 400 })
})

test('roles, ownership, business type and scuba review gates prevent self approval', () => {
  assert.doesNotThrow(() => permitPlaceReviewer(reviewer))
  assert.throws(() => permitPlaceReviewer({ ...reviewer, access: 'support' }), { status: 403 })
  assert.throws(() => permitPlaceOwner({ id: new ObjectId().toString(), role: 'vendor' }, business), { status: 403 })
  assert.throws(() => permitPlaceOwner({ id: ownerId.toString(), role: 'vendor' }, { ...business, status: 'pending' }), { status: 409 })
  assert.doesNotThrow(() => permitPlaceOwner({ id: ownerId.toString(), role: 'vendor' }, business))
  assert.throws(() => permitBusinessPlaceCategory(business, 'scuba'), { status: 400 })
  const draft = { ...placeFields(input), status: 'pending' }
  assert.throws(() => reviewPlace(draft, business, reviewer, { verified: false, note: 'No', positionAccuracy: 'approximate' }), { status: 409 })
  const reviewed = reviewPlace(draft, business, reviewer, { verified: true, note: 'Source and coordinate checked', positionAccuracy: 'approximate' })
  assert.equal(reviewed.status, 'approved')
  assert.equal(reviewed.verification.status, 'verified')
  assert.equal(reviewed.verification.reviewedBy.toString(), reviewer.id)
  const scuba = placeFields({ ...input, category: 'scuba', scuba: { operatorName: 'Test operator',
    operatorEvidence: 'Evidence for reviewer', eligibility: ['Medical screening required'],
    eligibilitySourceUrl: 'https://www.padi.com/us/en/blog/discover-scuba-diving-faqs' } })
  assert.throws(() => reviewPlace({ ...scuba, status: 'pending' }, { ...business, category: 'hotel' }, reviewer,
    { verified: true, note: 'Checked', positionAccuracy: 'approximate' }), { status: 400 })
})

test('public projection hides unapproved or suspended businesses and private review fields', async () => {
  const record = { _id: placeId, ...placeFields(input), status: 'approved',
    verification: { status: 'verified', note: 'Checked', source: input.source.url, reviewedAt: '2026-11-26', positionAccuracy: 'approximate', reviewedBy: reviewerId },
    internalNote: 'Never publish', createdAt: new Date(), updatedAt: new Date() }
  const placeTable = { find: () => ({ sort: () => ({ limit: () => ({ toArray: async () => [record] }) }) }),
    findOne: async () => record }
  const approvedTable = { find: () => ({ toArray: async () => [business] }), findOne: async () => business }
  const response = await publicPlaces({ placeTable, businessTable: approvedTable })
  assert.equal(response.locations.length, 1)
  assert.equal(response.locations[0].detailsUrl, `#/business/${placeId}`)
  assert.equal(response.locations[0].internalNote, undefined)
  assert.equal(response.locations[0].verification.reviewedBy, undefined)
  assert.equal(bookingAction(response.locations[0]), null)
  const details = await publicPlaceDetails(placeId.toString(), { placeTable, businessTable: approvedTable })
  assert.equal(details.business.name, 'Test hotel')
  assert.equal(details.business.ownerId, undefined)
  const suspendedTable = { find: () => ({ toArray: async () => [] }), findOne: async () => null }
  assert.equal((await publicPlaces({ placeTable, businessTable: suspendedTable })).locations.length, 0)
  await assert.rejects(publicPlaceDetails(placeId.toString(), { placeTable, businessTable: suspendedTable }), { status: 404 })
})

test('public and protected endpoints enforce methods and authentication before database access', async () => {
  assert.equal((await post(publicApi, {})).code, 405)
  assert.equal((await call(publicApi, { query: { id: 'bad' } })).code, 400)
  assert.equal((await call(vendorApi)).code, 401)
  assert.equal((await call(adminApi)).code, 401)
})
