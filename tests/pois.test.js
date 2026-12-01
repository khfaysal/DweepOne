import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { categoryOf, collect, inRing, pointOf } from '../scripts/refresh-island-pois.mjs'

const coastline = JSON.parse(await readFile(new URL('../src/client/public/geography/boundaries.geojson', import.meta.url), 'utf8'))

test('POI categories include named buildings and transport', () => {
  assert.equal(categoryOf({ building: 'yes' }), 'building')
  assert.equal(categoryOf({ amenity: 'ferry_terminal' }), 'transport')
  assert.equal(categoryOf({ shop: 'convenience', building: 'yes' }), 'shop')
  assert.equal(categoryOf({ building: 'no' }), null)
})

test('a polygon label stays inside a concave polygon', () => {
  const ring = [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3], [0, 0]]
  const point = pointOf({ type: 'way', geometry: ring.map(([lon, lat]) => ({ lon, lat })) })
  assert.ok(inRing(point, ring))
})

test('collection rejects mainland points and overlapping OSM objects', () => {
  const elements = [
    { type: 'node', id: 1, lat: 20.6171843, lon: 92.3253122, tags: { name: 'Test place', tourism: 'attraction', 'name:bn': 'পরীক্ষা' } },
    { type: 'way', id: 2, geometry: [{ lat: 20.6171843, lon: 92.3253122 }, { lat: 20.6171943, lon: 92.3253222 }], tags: { name: 'Test place', tourism: 'attraction' } },
    { type: 'node', id: 3, lat: 20.62, lon: 92.34, tags: { name: 'Mainland', shop: 'convenience' } },
  ]
  const { features, stats } = collect(elements, coastline, '2026-12-01')
  assert.equal(features.length, 1)
  assert.equal(features[0].id, 'node/1')
  assert.equal(stats.outside, 1)
  assert.equal(stats.overlapping, 1)
})

test('bilingual island names deduplicate an island node and its coastline', () => {
  const island = coastline.features.find(feature => feature.id === 'way/113139131')
  const node = { type: 'node', id: 1, lat: 20.584, lon: 92.336, tags: { name: 'ছেঁড়া দ্বীপ', 'name:en': 'Chera Dwip', place: 'island' } }
  const way = { type: 'way', id: 113139131, geometry: island.geometry.coordinates[0].map(([lon, lat]) => ({ lon, lat })), tags: { name: 'ছেঁড়া দ্বীপ', 'name:en': 'Chera Dwip', natural: 'coastline' } }
  const { features, stats } = collect([node, way], coastline, '2026-12-01')
  assert.equal(features.length, 1)
  assert.equal(stats.overlapping, 1)
})

test('published POIs remain attributed, unique, and within the reviewed coastlines', async () => {
  const dataset = JSON.parse(await readFile(new URL('../src/client/public/geography/pois.geojson', import.meta.url), 'utf8'))
  assert.equal(dataset.type, 'FeatureCollection')
  assert.equal(dataset.license, 'ODbL 1.0')
  assert.match(dataset.attribution, /OpenStreetMap contributors/)
  assert.match(dataset.retrievedAt, /^\d{4}-\d{2}-\d{2}$/)
  const ids = new Set()
  for (const feature of dataset.features) {
    assert.ok(!ids.has(feature.id), `duplicate ${feature.id}`)
    ids.add(feature.id)
    assert.equal(feature.properties.osmId, feature.id)
    assert.equal(feature.geometry.type, 'Point')
    assert.ok(coastline.features.some(island => inRing(feature.geometry.coordinates, island.geometry.coordinates[0])), `${feature.id} outside islands`)
    assert.ok(feature.properties.name && feature.properties.category && feature.properties.source && feature.properties.retrievedAt)
  }
})
