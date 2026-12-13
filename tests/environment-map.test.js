import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { addWasteReportPhoto, approveWasteReport, permitPreciseWaste, preciseWasteMap, publicWasteGroups, publicWasteMap, submitWasteReport, wasteLocationInput } from '../src/server/wasteMap.js'
import { parseGoogleMapsLink } from '../src/shared/waste-location.js'
import wasteApi from '../src/server/routes/waste-map.js'
import adminWasteApi from '../src/server/routes/admin-waste-map.js'
import wasteReportsApi from '../src/server/routes/waste-reports.js'
import { canShowWasteDensity, filterWasteAreas, validatePublicWaste } from '../src/client/src/explorer/wasteMapData.js'
import { reviewedSnapshots, loadHistoricalComparison } from '../src/client/src/explorer/historicalData.js'
import { loadSOS, validateContacts, validateFacilities } from '../src/client/src/sos/sosData.js'
import { call, post } from './api-client.js'

const report = (longitude, latitude, patch = {}) => ({
  geometry: { type: 'Point', coordinates: [longitude, latitude] }, category: 'plastic', status: 'approved',
  publicMapConsent: true, review: { status: 'approved', reviewedAt: '2026-11-26' },
  reporterName: 'Never public', ...patch,
})

test('public waste areas require consent, approval and three reports per coarse cell', async () => {
  const reports = [report(92.321, 20.621), report(92.322, 20.622), report(92.323, 20.623),
    report(92.325, 20.625, { publicMapConsent: false }), report(92.321, 20.621, { status: 'pending' }),
    report(92.331, 20.631)]
  const result = publicWasteGroups(reports)
  assert.equal(result.areas.length, 1)
  assert.equal(result.areas[0].count, 3)
  assert.notDeepEqual(result.areas[0].coordinates, { longitude: 92.321, latitude: 20.621 })
  assert.equal(JSON.stringify(result).includes('reporterName'), false)
  assert.equal(result.densityEligible, false)
  let publicProjection
  const table = { find: (_filter, options) => { publicProjection = options.projection
    return { limit: () => ({ toArray: async () => reports }) } } }
  assert.deepEqual((await publicWasteMap(table)).areas, result.areas)
  assert.equal(publicProjection.reporterName, undefined)
  assert.equal(publicProjection.reporterContact, undefined)
  assert.equal(publicProjection.reporterEmail, undefined)
  assert.equal(publicProjection.photos, undefined)
  assert.equal(filterWasteAreas(result.areas, 'plastic', 'approved').length, 1)
  assert.equal(filterWasteAreas(result.areas, 'glass', 'all').length, 0)
  assert.doesNotThrow(() => validatePublicWaste(result))
  assert.throws(() => validatePublicWaste({ ...result, areas: [{ ...result.areas[0], count: 1 }] }))
})

test('category and status controls keep density hidden below the visible data threshold', () => {
  const reports = []
  for (let cell = 0; cell < 5; cell++) {
    for (let index = 0; index < 6; index++) {
      reports.push(report(92.301 + cell * 0.01, 20.561 + index * 0.0001,
        { category: cell === 4 ? 'glass' : 'plastic', status: cell === 3 ? 'completed' : 'approved' }))
    }
  }
  const data = publicWasteGroups(reports)
  assert.equal(data.areas.length, 5)
  assert.equal(canShowWasteDensity(data, data.areas), true)
  assert.equal(canShowWasteDensity(data, filterWasteAreas(data.areas, 'plastic', 'all')), false)
  assert.equal(canShowWasteDensity(data, filterWasteAreas(data.areas, 'all', 'approved')), false)
  assert.equal(canShowWasteDensity({ ...data, densityEligible: false }, data.areas), false)
})

test('precise waste locations require owner access and never use the public projection', async () => {
  for (const user of [null, { role: 'vendor' }, { role: 'super_admin', access: 'reviewer' }]) {
    assert.throws(() => permitPreciseWaste(user), { status: 403 })
  }
  const owner = { role: 'super_admin', access: 'owner' }
  let preciseProjection
  const table = { find: (_filter, options) => { preciseProjection = options.projection
    return { sort: () => ({ limit: () => ({ toArray: async () => [report(92.321, 20.621)] }) }) } } }
  const result = await preciseWasteMap(owner, table)
  assert.deepEqual(result.reports[0].geometry.coordinates, [92.321, 20.621])
  assert.equal(preciseProjection.reporterContact, 1)
  assert.equal(preciseProjection.reporterEmail, 1)
  assert.equal(preciseProjection.description, 1)
  assert.equal(preciseProjection.photos, 1)
  assert.equal((await call(adminWasteApi)).code, 401)
  assert.equal((await post(wasteApi, {})).code, 405)
})

test('Maps links are validated, parsed only when coordinates are explicit, and retained otherwise', () => {
  assert.deepEqual(parseGoogleMapsLink('https://www.google.com/maps/@20.6201,92.3201,16z')?.coordinates,
    { latitude: 20.6201, longitude: 92.3201 })
  assert.deepEqual(parseGoogleMapsLink('https://www.google.com/maps/dir/?api=1&destination=20.62%2C92.32')?.coordinates,
    { latitude: 20.62, longitude: 92.32 })
  assert.deepEqual(parseGoogleMapsLink('https://www.google.com/maps/place/Beach/data=!3d20.62!4d92.32')?.coordinates,
    { latitude: 20.62, longitude: 92.32 })
  assert.equal(parseGoogleMapsLink('https://maps.app.goo.gl/example')?.coordinates, null)
  assert.equal(parseGoogleMapsLink('https://www.google.com/maps/place/Saint+Martin')?.coordinates, null)
  for (const value of ['https://evil.example/maps/@20,92', 'javascript:alert(1)', 'https://goo.gl/other',
    'https://www.google.com/maps', 'https://maps.app.goo.gl/']) {
    assert.equal(parseGoogleMapsLink(value), null)
  }
})

test('report submissions require a usable location and only coordinate reports can reach public grouping', async () => {
  const user = { id: '507f1f77bcf86cd799439011', role: 'customer', name: 'Amina Rahman', email: 'AMINA@example.com' }
  assert.throws(() => wasteLocationInput({}), { status: 400 })
  assert.throws(() => wasteLocationInput({ googleMapsUrl: 'https://example.com/place' }), { status: 400 })
  assert.equal((await post(wasteReportsApi, { category: 'plastic' })).code, 401)
  await assert.rejects(submitWasteReport({ category: 'plastic', googleMapsUrl: 'https://maps.app.goo.gl/example' }, null), { status: 403 })
  await assert.rejects(submitWasteReport({ category: 'plastic', googleMapsUrl: 'https://maps.app.goo.gl/example' }, { ...user, role: 'vendor' }), { status: 403 })
  await assert.rejects(submitWasteReport({ category: 'plastic', googleMapsUrl: 'https://maps.app.goo.gl/example' }, { ...user, email: '' }), { status: 400 })
  await assert.rejects(submitWasteReport({ category: 'plastic', googleMapsUrl: 'https://maps.app.goo.gl/example', description: 'x'.repeat(1001) }, user), { status: 400 })
  const inserted = []
  const table = { insertOne: async record => { inserted.push(record); return { insertedId: { toString: () => 'report-id' } } } }
  const first = await submitWasteReport({ category: 'plastic', googleMapsUrl: 'https://maps.app.goo.gl/example', publicMapConsent: true,
    reporterName: 'Spoofed', reporterEmail: 'spoofed@example.com', reporterContact: '000' }, user, table)
  assert.equal(inserted[0].geometry, undefined)
  assert.equal(inserted[0].publicMapConsent, false)
  assert.equal(inserted[0].reporterId, user.id)
  assert.equal(inserted[0].reporterName, user.name)
  assert.equal(inserted[0].reporterContact, 'amina@example.com')
  assert.equal(inserted[0].reporterEmail, 'amina@example.com')
  assert.deepEqual(inserted[0].photos, [])
  assert.equal(first.reportedAt, inserted[0].createdAt.toISOString())
  await submitWasteReport({ category: 'glass', currentLocation: { latitude: 20.62, longitude: 92.32, accuracy: 8 },
    publicMapConsent: true, description: '  Broken glass near the jetty.  ' }, user, table)
  assert.deepEqual(inserted[1].geometry.coordinates, [92.32, 20.62])
  assert.equal(inserted[1].accuracyMetres, 8)
  assert.match(inserted[1].googleMapsUrl, /destination=20.62%2C92.32/)
  assert.equal(inserted[1].locationSource, 'current_location')
  assert.equal(inserted[1].publicMapConsent, true)
  assert.equal(inserted[1].reporterEmail, 'amina@example.com')
  assert.equal(inserted[1].description, 'Broken glass near the jetty.')
  assert.equal(publicWasteGroups(inserted).areas.length, 0)
})

test('only the report owner can add up to three private waste photos', async () => {
  const user = { id: '507f1f77bcf86cd799439011', role: 'customer' }
  const reportId = '507f1f77bcf86cd799439012'
  const data = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64')
  let photos = []
  const table = {
    findOne: async filter => filter.reporterId === user.id ? { photos } : null,
    updateOne: async (filter, update) => {
      assert.equal(filter.reporterId, user.id)
      assert.equal(filter.status, 'pending')
      assert.ok(filter.$expr)
      if (photos.length >= 3) return { matchedCount: 0 }
      photos = [...photos, update.$push.photos]
      return { matchedCount: 1 }
    },
  }
  const cleaned = []
  const media = { upload: async (_bytes, _format, _name, publicId) => ({ cloudinaryPublicId: publicId,
    url: 'https://res.cloudinary.com/example/image/upload/photo.png', width: 10, height: 10 }),
  cleanup: async publicId => cleaned.push(publicId) }
  assert.equal((await post(wasteReportsApi, { action: 'photo', reportId, data })).code, 401)
  await assert.rejects(addWasteReportPhoto({ ...user, id: '507f1f77bcf86cd799439013' }, { reportId, data }, table, media), { status: 404 })
  await assert.rejects(addWasteReportPhoto({ ...user, role: 'vendor' }, { reportId, data }, table, media), { status: 403 })
  for (let i = 0; i < 3; i++) await addWasteReportPhoto(user, { reportId, data }, table, media)
  assert.equal(photos.length, 3)
  await assert.rejects(addWasteReportPhoto(user, { reportId, data }, table, media), { status: 409 })
  assert.equal(cleaned.length, 0)
  const raceTable = { findOne: async () => ({ photos: [] }), updateOne: async () => ({ matchedCount: 0 }) }
  await assert.rejects(addWasteReportPhoto(user, { reportId, data: Buffer.from('not an image').toString('base64') }, raceTable, media), { status: 400 })
  await assert.rejects(addWasteReportPhoto(user, { reportId, data }, raceTable, media), { status: 409 })
  assert.equal(cleaned.length, 1)
})

test('collectors see only assigned exact reports', async () => {
  const collector = { role: 'super_admin', access: 'collector', id: 'collector-id' }
  let filter
  const table = { find: condition => { filter = condition; return { sort: () => ({ limit: () => ({ toArray: async () => [] }) }) } } }
  await preciseWasteMap(collector, table)
  assert.equal(filter.assignedCollectorId, collector.id)
  assert.throws(() => permitPreciseWaste({ role: 'super_admin', access: 'reviewer' }), { status: 403 })
})

test('only owner approval can make a consented coordinate report map eligible', async () => {
  const owner = { role: 'super_admin', access: 'owner', id: 'owner-id' }
  const reportId = '507f1f77bcf86cd799439011'
  let saved
  const table = { findOne: async () => ({ _id: reportId, ...report(92.321, 20.621, { status: 'pending', review: { status: 'pending' } }) }),
    updateOne: async (_filter, update) => { saved = update.$set; return { matchedCount: 1 } } }
  await assert.rejects(approveWasteReport({ role: 'super_admin', access: 'collector' }, { reportId }, table), { status: 403 })
  await approveWasteReport(owner, { reportId }, table)
  assert.equal(saved.status, 'approved')
  assert.equal(saved.review.status, 'approved')
  assert.match(saved.review.reviewedAt, /^\d{4}-\d{2}-\d{2}$/)
})

const historyItem = (id, date) => ({ id, acquiredAt: date, resolutionMetres: 10,
  source: { name: 'Reviewed source', url: 'https://example.org/image' }, license: 'Reviewed license',
  limitations: 'Tide and cloud conditions differ.', crs: 'EPSG:4326', aligned: true,
  bounds: { west: 92.31, south: 20.57, east: 92.34, north: 20.64 }, width: 100, height: 200,
  image: `history/${id}.webp`, review: { status: 'approved', reviewedAt: '2026-11-26', reviewer: 'Test reviewer' } })

test('historical comparison needs three reviewed aligned images and provenance', async () => {
  const pending = JSON.parse(await readFile('src/client/public/history/manifest.json', 'utf8'))
  assert.equal(reviewedSnapshots(pending).status, 'pending')
  const manifest = { version: 1, snapshots: [historyItem('a', '2019-11-25'), historyItem('b', '2021-11-25'), historyItem('c', '2024-11-25')] }
  assert.equal(reviewedSnapshots(manifest).status, 'ready')
  assert.throws(() => reviewedSnapshots({ ...manifest, snapshots: [...manifest.snapshots.slice(0, 2),
    { ...manifest.snapshots[2], bounds: { ...manifest.snapshots[2].bounds, east: 92.33 } }] }), /identical bounds/)
  assert.throws(() => reviewedSnapshots({ ...manifest, snapshots: [...manifest.snapshots.slice(0, 2),
    { ...manifest.snapshots[2], resolutionMetres: null }] }), /reviewed/)
  const loaded = await loadHistoricalComparison({ fetcher: async () => ({ ok: true, json: async () => pending }) })
  assert.equal(loaded.status, 'pending')
})

test('SOS uses dated official contacts and previously cached details while offline', async () => {
  const directory = validateContacts(JSON.parse(await readFile('src/client/public/sos/directory.json', 'utf8')))
  assert.deepEqual(directory.contacts.map(item => item.phone), ['999', '1090'])
  const facility = { id: 'test:facility', category: 'emergency', name: 'Reviewed test facility',
    description: 'Test record only', coordinates: { longitude: 92.32, latitude: 20.62 },
    positionNote: 'Test position', source: { label: 'Test', url: 'https://example.org/facility' },
    verification: { status: 'verified', note: 'Test review', source: 'https://example.org/facility', reviewedAt: '2026-11-26' },
    images: [], restrictions: [], detailsUrl: 'https://example.org/facility', reservation: null }
  assert.equal(validateFacilities({ locations: [facility] }).length, 1)
  const store = new Map()
  const storage = { getItem: key => store.get(key) || null, setItem: (key, value) => store.set(key, value) }
  const online = await loadSOS({ storage, now: '2026-11-26T12:00:00.000Z', fetcher: async url => ({
    ok: true, json: async () => url.includes('directory.json') ? directory : { locations: [facility] },
  }) })
  assert.equal(online.contacts.length, 2)
  assert.equal(online.contactsOffline, false)
  const offline = await loadSOS({ storage, fetcher: async () => { throw new Error('offline') } })
  assert.equal(offline.contactsOffline, true)
  assert.equal(offline.facilitiesOffline, true)
  assert.equal(offline.contacts.length, 2)
  assert.equal(offline.contactCachedAt, '2026-11-26T12:00:00.000Z')
  assert.equal(offline.facilities.length, 1)
  assert.equal(offline.facilities[0].verification.status, 'verified')
})
