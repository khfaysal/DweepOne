import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as Cesium from 'cesium'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { LOCATION_CATEGORIES } from '../src/client/src/explorer/locationCategories.js'
import { bookingAction, coordinateText, copyCoordinates, filterLocations, loadLocations, loadSnapshotLocations, locationCounts, representativePoint, safeLocationUrl, validateLocation } from '../src/client/src/explorer/locationData.js'
import { createLocationMarkers, markerImage } from '../src/client/src/explorer/locationMarkers.js'
import { displayPoiName, filterPois, loadPoiDataset, poiAddress, withoutApprovedDuplicates } from '../src/client/src/explorer/poiData.js'
import { renderGeographyLayer } from '../src/client/src/explorer/renderGeography.js'
import { ISLAND_MAP } from '../src/client/src/explorer/islandMapConfig.js'

const fixture = {
  id: 'test:location', name: 'Test café', category: 'restaurants', coordinates: { longitude: 92.32, latitude: 20.62 },
  description: 'Automated test fixture', verification: { status: 'development', note: 'Test only' },
  source: { label: 'Test', url: 'https://example.com/source' }, detailsUrl: 'https://example.com/details', images: [], restrictions: [], reservation: null,
}
const localFetch = async url => ({ ok: true, json: async () => JSON.parse(await readFile(`src/client/public${url}`, 'utf8')) })

test('island frame covers both labeled islands and cancelled geography leaves no layer', async () => {
  for (const point of [ISLAND_MAP.mainIsland, ISLAND_MAP.cheraDwip]) {
    assert.ok(point.longitude >= ISLAND_MAP.frame.west && point.longitude <= ISLAND_MAP.frame.east)
    assert.ok(point.latitude >= ISLAND_MAP.frame.south && point.latitude <= ISLAND_MAP.frame.north)
  }
  let releaseAdd, cancelled = false, removed = 0, rendered = 0
  const source = { entities: { values: [] } }
  const C = { Color: { fromCssColorString: () => ({ withAlpha: () => ({}) }) },
    GeoJsonDataSource: { load: async () => source } }
  const viewer = { isDestroyed: () => false, dataSources: {
    add: () => new Promise(resolve => { releaseAdd = () => resolve(source) }),
    remove: () => { removed++ },
  }, scene: { requestRender: () => { rendered++ } } }
  const layer = { color: '#ffffff', style: 'line', id: 'roads', visible: true }
  const pending = renderGeographyLayer(viewer, C, layer, { features: [] }, () => cancelled)
  await Promise.resolve()
  cancelled = true
  releaseAdd()
  assert.equal(await pending, null)
  assert.equal(removed, 1)
  assert.equal(rendered, 0)
})

test('snapshot adapter labels all 28 actual OSM records as development data without commercial claims', async () => {
  const data = await loadSnapshotLocations({ fetcher: localFetch })
  assert.equal(data.locations.length, 28)
  assert.equal(data.issues.length, 0)
  assert.equal(new Set(data.locations.map(location => location.id)).size, 28)
  assert.ok(data.locations.every(location => location.verification.status === 'development' && location.reservation === null && location.images.length === 0))
  assert.deepEqual(locationCounts(data.locations), { hotels: 10, resorts: 4, lodging: 3, restaurants: 3, beaches: 3, attractions: 1, ferries: 1, scuba: 0, rentals: 0, emergency: 3, plasticloop: 0 })
  assert.equal(filterLocations(data.locations, '', 'resorts').length, 4)
  assert.equal(filterLocations(data.locations, '', 'hotels').length, 10)
  assert.match(data.locations.find(location => location.category === 'ferries').name, /Unnamed/)
  assert.ok(data.locations.every(location => location.detailsUrl.startsWith('https://www.openstreetmap.org/')))
})

test('partial repository errors preserve available categories and report failures; abort never returns stale results', async () => {
  const data = await loadSnapshotLocations({ fetcher: url => url.endsWith('beaches.geojson') ? Promise.resolve({ ok: false, status: 503 }) : localFetch(url) })
  assert.equal(data.locations.length, 25)
  assert.equal(data.issues[0].category, 'beaches')
  await assert.rejects(loadSnapshotLocations({ fetcher: async () => ({ ok: false, status: 500 }) }), /HTTP 500/)
  await assert.rejects(loadSnapshotLocations({ fetcher: url => url.endsWith('.geojson') ? Promise.resolve({ ok: false, status: 503 }) : localFetch(url) }), /No location categories/)
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(loadSnapshotLocations({ fetcher: localFetch, signal: controller.signal }), { name: 'AbortError' })
})

test('live adapter loads only reviewed API records and never promotes the OSM snapshot', async () => {
  const verified = { ...fixture, verification: { status: 'verified', note: 'Reviewed', source: 'https://example.com/source', reviewedAt: '2026-11-26' } }
  const fetcher = async url => { assert.equal(url, '/api/pois'); return { ok: true, json: async () => ({ locations: [verified] }) } }
  const data = await loadLocations({ fetcher })
  assert.equal(data.locations.length, 1)
  assert.equal(data.datasetStatus, 'reviewed')
  await assert.rejects(loadLocations({ fetcher: async () => ({ ok: true, json: async () => ({ locations: [fixture] }) }) }), /Unreviewed/)
  await assert.rejects(loadLocations({ fetcher: async () => ({ ok: false, status: 503 }) }), /HTTP 503/)
})

test('search intersects category with case/accent-insensitive terms and honest empty categories', () => {
  const locations = [fixture, { ...fixture, id: 'test:beach', category: 'beaches', name: 'West Beach' }]
  assert.equal(filterLocations(locations, 'CAFE rest').length, 1)
  assert.equal(filterLocations(locations, 'cafe', 'beaches').length, 0)
  assert.equal(filterLocations(locations, '  west ', 'beaches')[0].id, 'test:beach')
  assert.equal(filterLocations(locations, '', 'plasticloop').length, 0)
  assert.equal(filterLocations(locations, 'no such location').length, 0)
  assert.equal(filterLocations([{ ...fixture, nameEn: 'South Beach', nameBn: 'দক্ষিণ সৈকত' }], 'দক্ষিণ', 'restaurants').length, 1)
})

test('coordinates copy in latitude-longitude order and missing addresses stay hidden', async () => {
  assert.equal(coordinateText({ latitude: 20.6171843, longitude: 92.3253122 }), '20.6171843, 92.3253122')
  const writes = []
  assert.equal(await copyCoordinates({ latitude: 20.6171843, longitude: 92.3253122 }, { writeText: async value => writes.push(value) }), writes[0])
  await assert.rejects(copyCoordinates({ latitude: 20.6, longitude: 92.3 }, null), /Clipboard is unavailable/)
  assert.equal(poiAddress({ 'addr:country': 'BD' }), null)
  assert.equal(poiAddress({ 'addr:street': 'Jetty Road', 'addr:city': "St. Martin's Island" }), "Jetty Road, St. Martin's Island")
})

test('detail cards expose available fields and keep unverified POIs free of booking and invented images', async () => {
  const previousLocation = globalThis.location
  globalThis.location = { hostname: 'localhost' }
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { LocationDetails, PoiDetails } = await vite.ssrLoadModule('/src/explorer/LocationExplorer.jsx')
    const { locations } = await loadPoiDataset({ fetcher: localFetch })
    const resort = locations.find(item => item.osmId === 'node/8015870922')
    const mapped = renderToStaticMarkup(React.createElement(PoiDetails, { location: { ...resort, name: displayPoiName(resort) }, onClose() {}, onFocus() {} }))
    assert.match(mapped, /Shayari Eco Resort/)
    assert.match(mapped, /Coordinates/)
    assert.match(mapped, /Opening hours/)
    assert.match(mapped, /Visit website/)
    assert.match(mapped, /Copy coordinates/)
    assert.match(mapped, /Focus on map/)
    assert.doesNotMatch(mapped, /<img|reservation|rating|review|Address<\/dt>/i)
    const approved = { ...fixture, verification: { status: 'verified', note: 'Reviewed', source: fixture.source.url, reviewedAt: '2026-12-01' },
      detailsUrl: '#/business/0123456789abcdef01234567', detailsLabel: 'View approved business details',
      images: [{ src: 'https://example.com/approved.jpg', alt: 'Approved place', credit: 'Test review' }] }
    const reviewed = renderToStaticMarkup(React.createElement(LocationDetails, { location: approved, onClose() {}, onFocus() {} }))
    assert.match(reviewed, /Approved place/)
    assert.match(reviewed, /View related DweepOne business/)
    assert.match(reviewed, /target="_blank"/)
    assert.match(reviewed, /Copy coordinates/)
    assert.doesNotMatch(reviewed, /View reservation options/)
  } finally {
    await vite.close()
    if (previousLocation === undefined) delete globalThis.location
    else globalThis.location = previousLocation
  }
})

test('location contract rejects unsafe links, unverifiable verification and invalid positions', () => {
  assert.equal(validateLocation(fixture), fixture)
  for (const url of ['javascript:alert(1)', '//evil.example', '/\\evil.example', 'https://u:p@example.com', 'data:text/html,test']) assert.equal(safeLocationUrl(url), null)
  for (const url of ['#/service/stay', '/approved/details', 'https://example.com/details']) assert.equal(safeLocationUrl(url), url)
  for (const patch of [{ category: 'invented' }, { coordinates: { longitude: 20.62, latitude: 92.32 } }, { verification: { status: 'verified', note: 'yes' } }, { detailsUrl: 'javascript:bad()' }, { images: [{ src: '/test.png', alt: 'Test' }] }, { restrictions: 'unknown' }]) {
    assert.throws(() => validateLocation({ ...fixture, ...patch }))
  }
})

test('reservation actions require explicit support, evidence-backed records and a safe URL', () => {
  assert.equal(bookingAction(fixture), null)
  const reservation = { supported: true, url: 'https://example.com/reserve' }
  assert.equal(bookingAction({ ...fixture, reservation }), null)
  const verified = validateLocation({ ...fixture, reservation, verification: { status: 'verified', note: 'Test fixture', reviewedAt: '2026-11-26', source: 'Test' } })
  assert.equal(bookingAction(verified), reservation.url)
  assert.equal(bookingAction({ ...verified, reservation: null }), null)
  assert.equal(bookingAction({ ...verified, reservation: { supported: true, url: 'javascript:bad()' } }), null)
})

test('representative polygon anchors avoid holes and invalid geometry', () => {
  const outer = [[92.32,20.62],[92.33,20.62],[92.33,20.63],[92.32,20.63],[92.32,20.62]]
  assert.deepEqual(representativePoint({ type: 'Point', coordinates: outer[0] }), outer[0])
  const center = representativePoint({ type: 'Polygon', coordinates: [outer] })
  assert.ok(Math.abs(center[0] - 92.325) < 1e-9)
  const hole = [[92.324,20.624],[92.326,20.624],[92.326,20.626],[92.324,20.626],[92.324,20.624]]
  assert.deepEqual(representativePoint({ type: 'Polygon', coordinates: [outer,hole] }), outer[0])
  assert.throws(() => representativePoint({ type: 'LineString', coordinates: outer }))
})

test('every category has a distinct shared-brand marker and a visible selected variant', () => {
  assert.equal(new Set(LOCATION_CATEGORIES.map(category => markerImage(category.id))).size, LOCATION_CATEGORIES.length)
  assert.notEqual(markerImage('beaches'), markerImage('beaches', true))
  assert.match(decodeURIComponent(markerImage('scuba')), /<svg/)
  assert.notEqual(markerImage('osm:place'), markerImage('osm:tourism'))
})

test('offline POIs support bilingual search, category filters, priority and approved deduplication', async () => {
  const { locations, retrievedAt } = await loadPoiDataset({ fetcher: localFetch })
  assert.equal(locations.length, 36)
  assert.equal(retrievedAt, '2026-12-01')
  const island = locations.find(location => location.osmId === 'node/2481968218')
  assert.equal(island.priority, 3)
  assert.equal(displayPoiName(island, 'bn'), 'সেন্ট মার্টিন দ্বীপ')
  assert.equal(displayPoiName(island, 'en'), "St. Martin's Island")
  assert.ok(filterPois(locations, 'সেন্ট মার্টিন', 'osm:place').some(location => location.id === island.id))
  assert.ok(filterPois(locations, 'restaurant', 'restaurants').length >= 1)
  assert.equal(withoutApprovedDuplicates(locations, [{ ...fixture, source: { url: island.source.url } }]).length, 35)
})

test('marker filtering and selection reuse data sources; clusters, camera targeting and cleanup work', async () => {
  let picked, clicked, selected, clustered, flight, destroyed = 0
  const C = { ...Cesium, ScreenSpaceEventHandler: class { setInputAction(fn) { clicked = fn } destroy() { destroyed++ } } }
  const viewer = { dataSources: new C.DataSourceCollection(), isDestroyed: () => false,
    clock: { currentTime: C.JulianDate.now() },
    scene: { canvas: {}, mode: C.SceneMode.SCENE3D, requestRender() {}, pick: () => picked, globe: { getHeight: () => 12 } },
    camera: { heading: 0, cancelFlight() {}, flyToBoundingSphere(sphere, options) { flight = { sphere, options } }, flyTo(options) { flight = options } },
  }
  const layer = createLocationMarkers(viewer, C, { onSelect: value => { selected = value }, onCluster: value => { clustered = value }, reducedMotion: true })
  await layer.ready
  const source = viewer.dataSources.get(0), major = viewer.dataSources.get(1), selection = viewer.dataSources.get(2)
  layer.update([fixture], null)
  assert.equal(source.entities.values.length, 1)
  assert.equal(source.entities.getById(fixture.id).label.text.getValue(), fixture.name)
  assert.equal(source.entities.getById(fixture.id).billboard.heightReference.getValue(), C.HeightReference.CLAMP_TO_GROUND)
  assert.equal(source.entities.getById(fixture.id).label.distanceDisplayCondition.getValue().far, 4500)
  layer.setVisible(false)
  assert.equal(source.show, false)
  assert.equal(major.show, false)
  assert.equal(selection.show, false)
  layer.setVisible(true)
  assert.equal(source.show, true)
  layer.update([fixture, { ...fixture, id: 'test:middle', name: 'Beach', priority: 2 }, { ...fixture, id: 'test:major', name: 'Major island', priority: 3 }], null)
  assert.equal(major.entities.values.length, 1)
  assert.equal(major.entities.values[0].label.distanceDisplayCondition.getValue().far, 100000)
  const visibleAt = meters => [...source.entities.values, ...major.entities.values]
    .filter(entity => meters < entity.label.distanceDisplayCondition.getValue().far).map(entity => entity.id).sort()
  assert.deepEqual(visibleAt(40000), ['test:major'])
  assert.deepEqual(visibleAt(12000), ['test:major', 'test:middle'])
  assert.deepEqual(visibleAt(2000), ['test:location', 'test:major', 'test:middle'])
  picked = { id: source.entities.getById(fixture.id) }
  clicked({ position: {} })
  assert.equal(selected.id, fixture.id)
  layer.update([fixture], fixture.id)
  assert.equal(viewer.dataSources.get(0), source)
  assert.equal(source.entities.values.length, 0)
  assert.equal(selection.entities.values.length, 1)
  layer.flyTo(fixture)
  assert.equal(flight.options.duration, 0)
  assert.equal(flight.options.offset.range, 850)
  viewer.scene.mode = C.SceneMode.SCENE2D
  layer.flyTo(fixture)
  assert.equal(flight.duration, 0)
  assert.ok(flight.destination)
  viewer.scene.mode = C.SceneMode.SCENE3D
  picked = { id: { locationCluster: [fixture.id] } }
  clicked({ position: {} })
  assert.equal(clustered[0].id, fixture.id)
  layer.update([], null)
  assert.equal(selection.entities.values.length, 0)
  assert.equal(source.clustering.enabled, true)
  assert.equal(source.clustering.clusterLabels, true)
  layer.destroy(); layer.destroy()
  assert.equal(viewer.dataSources.length, 0)
  assert.equal(source.clustering.clusterEvent.numberOfListeners, 0)
  assert.equal(destroyed, 1)
})
