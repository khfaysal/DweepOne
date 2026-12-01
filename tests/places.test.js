import assert from 'node:assert/strict'
import test from 'node:test'
import { ObjectId } from 'mongodb'
import publicApi from '../api/places.js'
import poiApi from '../api/pois.js'
import vendorApi from '../api/vendor-places.js'
import adminApi from '../api/admin-places.js'
import { claimImportedPlace, findDuplicatePlace, permitBusinessPlaceCategory, permitPlaceOwner, permitPlaceReviewer, placeFields, pointGeometry, samePlace,
  publicPlaceDetails, publicPlaces, reviewPlace, statusPlace } from '../src/server/places.js'
import { importedPoi, syncImportedPois, validatePoiCollection } from '../src/server/poiImport.js'
import { readFile } from 'node:fs/promises'
import { bookingAction, loadLocations } from '../src/client/src/explorer/locationData.js'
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
  assert.equal(placeFields({ ...input, source: { ...input.source, url: 'https://www.openstreetmap.org/node/123' } }).sourceId, 'node/123')
  assert.throws(() => placeFields({ ...input, sourceId: 'way/123', source: { ...input.source, url: 'https://www.openstreetmap.org/node/123' } }), { status: 400 })
  assert.equal(placeFields({ ...input, nameBn: 'পরীক্ষা', modelId: 'lighthouse_1' }).nameBn, 'পরীক্ষা')
  assert.throws(() => placeFields({ ...input, modelId: '../secret' }), { status: 400 })
})

test('source ID and bilingual nearby names identify duplicate places', async () => {
  const old = { ...placeFields({ ...input, name: 'Blue Marine', nameBn: 'ব্লু মেরিন', source: { ...input.source, url: 'https://www.openstreetmap.org/node/123' } }), _id: placeId }
  const near = { ...old, sourceId: 'node/999', name: 'Other spelling', nameBn: undefined, geometry: { type: 'Point', coordinates: [92.32005, 20.62005] } }
  assert.equal(samePlace(old, near), false)
  assert.equal(samePlace(old, { ...near, nameBn: 'ব্লু মেরিন' }), true)
  assert.equal(samePlace(old, { ...near, sourceId: old.sourceId, geometry: { type: 'Point', coordinates: [92.34, 20.64] } }), true)
  const table = { findOne: async query => query.sourceId === old.sourceId ? old : null,
    find: () => ({ limit: () => ({ toArray: async () => [old] }) }) }
  assert.equal(await findDuplicatePlace(table, old), old)
  assert.equal(await findDuplicatePlace(table, near), null)
  assert.equal(await findDuplicatePlace(table, { ...near, nameBn: 'ব্লু মেরিন' }), old)
})

test('vendor claim reuses an imported POI and requires an unclaimed current revision', async () => {
  const source = { label: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org/node/123', observedAt: '2026-12-01' }
  const fields = placeFields({ ...input, source })
  const imported = { _id: new ObjectId(), sourceId: 'node/123', origin: 'osm', status: 'imported', revision: 0,
    sourceSnapshot: { name: 'OSM source name' } }
  let update
  const table = { findOneAndUpdate: async (query, mutation) => { update = { query, mutation }; return { ...imported, ...mutation.$set, revision: 1 } } }
  const owner = { id: ownerId.toString(), role: 'vendor' }
  assert.doesNotThrow(() => permitPlaceOwner(owner, business))
  const claimed = await claimImportedPlace(table, imported, fields, owner, business)
  assert.equal(claimed.status, 'pending')
  assert.equal(claimed.businessId.toString(), businessId.toString())
  assert.equal(update.query.revision, 0)
  assert.equal(update.mutation.$set.sourceSnapshot, undefined)
  assert.throws(() => permitPlaceOwner({ ...owner, id: new ObjectId().toString() }, business), { status: 403 })
  await assert.rejects(claimImportedPlace(table, { ...imported, status: 'approved' }, fields, owner, business), { status: 409 })
  await assert.rejects(claimImportedPlace(table, imported, { ...fields, sourceId: 'node/999' }, owner, business), { status: 409 })
  await assert.rejects(claimImportedPlace({ findOneAndUpdate: async () => null }, imported, fields, owner, business), { status: 409 })
})

test('OSM refresh inserts drafts, is repeatable, and protects verified edits', async () => {
  const collection = JSON.parse(await readFile('src/client/public/geography/pois.geojson', 'utf8'))
  assert.equal(validatePoiCollection(collection).length, 36)
  assert.throws(() => importedPoi({ ...collection.features[0], geometry: { type: 'Point', coordinates: [20.62, 92.32] } }), { status: 400 })
  const rows = []
  const table = {
    findOne: async query => rows.find(row => row.sourceId === query.sourceId) || null,
    find: () => ({ limit: () => ({ toArray: async () => rows }) }),
    insertOne: async record => { record._id = new ObjectId(); rows.push(record) },
    updateOne: async (query, update) => {
      const row = rows.find(item => item._id.equals(query._id) && item.status === query.status && item.revision === query.revision)
      if (!row) return { matchedCount: 0 }
      Object.assign(row, update.$set)
      for (const key of Object.keys(update.$unset || {})) delete row[key]
      row.revision += update.$inc.revision
      return { matchedCount: 1 }
    },
  }
  const preview = await syncImportedPois(collection, { table })
  assert.equal(preview.inserted, 36)
  assert.equal(rows.length, 0)
  const first = await syncImportedPois(collection, { table, apply: true })
  assert.equal(first.inserted, 36)
  assert.equal(rows.length, 36)
  assert.ok(rows.every(row => row.status === 'imported' && row.verification.status === 'unverified'))
  rows[0].status = 'approved'; rows[0].name = 'Manually verified name'; rows[0].verification = { status: 'verified', note: 'Field checked' }
  const modified = structuredClone(collection)
  modified.features[0].properties.name = 'Changed OSM name'
  const repeat = await syncImportedPois(modified, { table, apply: true })
  assert.equal(repeat.protected, 1)
  assert.equal(repeat.updated, 35)
  assert.equal(rows[0].name, 'Manually verified name')
  assert.equal(rows[0].verification.status, 'verified')
  assert.equal(rows[1].revision, 1)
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
  assert.equal(statusPlace({ status: 'imported' }, 'hide', 'Incorrect OSM location').status, 'hidden')
  assert.throws(() => statusPlace({ status: 'hidden' }, 'hide', 'Again'), { status: 409 })
  assert.throws(() => reviewPlace({ status: 'imported' }, null, reviewer, { verified: true, note: 'Unchecked', positionAccuracy: 'approximate' }), { status: 400 })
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

test('public POI projection merges approved business places and verified OSM records without overlaps', async () => {
  const businessPlace = { _id: new ObjectId(), ...placeFields(input), status: 'approved', origin: 'vendor',
    verification: { status: 'verified', note: 'Reviewed', source: input.source.url, reviewedAt: '2026-12-01' } }
  const osmPlace = { _id: new ObjectId(), ...placeFields({ ...input, businessId: undefined,
    source: { label: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org/node/123', observedAt: '2026-12-01' } }),
    status: 'approved', origin: 'osm', verification: { status: 'verified', note: 'Field checked', source: 'OSM', reviewedAt: '2026-12-01' } }
  const nearbyDistinct = { ...osmPlace, _id: new ObjectId(), sourceId: 'node/124', name: 'Distinct place',
    geometry: { type: 'Point', coordinates: [92.3202, 20.6202] },
    source: { ...osmPlace.source, url: 'https://www.openstreetmap.org/node/124' } }
  const importedDraft = { ...osmPlace, _id: new ObjectId(), sourceId: 'node/125', status: 'imported' }
  const placeTable = { find: () => ({ sort: () => ({ limit: () => ({ toArray: async () => [osmPlace, importedDraft, businessPlace, nearbyDistinct] }) }) }) }
  const businessTable = { find: () => ({ toArray: async () => [business] }) }
  const result = await publicPlaces({ placeTable, businessTable })
  assert.equal(result.locations.length, 2)
  assert.equal(result.locations[0].id, businessPlace._id.toString())
  assert.equal(result.locations[1].osmId, 'node/124')
  assert.equal(result.locations[1].origin, 'osm')
  assert.ok(result.locations.every(place => place.verification.status === 'verified'))
  const mapped = await loadLocations({ fetcher: async url => {
    assert.equal(url, '/api/pois')
    return { ok: true, json: async () => result }
  } })
  assert.equal(mapped.locations.length, 2)
  assert.equal(mapped.locations[1].osmId, 'node/124')
})

test('public and protected endpoints enforce methods and authentication before database access', async () => {
  assert.equal((await post(publicApi, {})).code, 405)
  assert.equal((await post(poiApi, {})).code, 405)
  assert.equal((await call(publicApi, { query: { id: 'bad' } })).code, 400)
  assert.equal((await call(vendorApi)).code, 401)
  assert.equal((await call(adminApi)).code, 401)
})
