import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { permitPreciseWaste, preciseWasteMap, publicWasteGroups, publicWasteMap } from '../src/server/wasteMap.js'
import wasteApi from '../api/waste-map.js'
import adminWasteApi from '../api/admin-waste-map.js'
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
  const table = { find: () => ({ limit: () => ({ toArray: async () => reports }) }) }
  assert.deepEqual((await publicWasteMap(table)).areas, result.areas)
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
  const table = { find: () => ({ sort: () => ({ limit: () => ({ toArray: async () => [report(92.321, 20.621)] }) }) }) }
  const result = await preciseWasteMap(owner, table)
  assert.deepEqual(result.reports[0].geometry.coordinates, [92.321, 20.621])
  assert.equal((await call(adminWasteApi)).code, 401)
  assert.equal((await post(wasteApi, {})).code, 405)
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
