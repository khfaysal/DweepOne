import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { validateGeoJson, validateGeographyManifest, loadGeoJsonLayer } from '../src/client/src/explorer/geographicData.js'

const directory = resolve('src/client/public/geography')

test('published geographic layers have valid island GeoJSON and unique OSM IDs', async () => {
  const manifest = validateGeographyManifest(JSON.parse(await readFile(resolve(directory, 'manifest.json'), 'utf8')))
  const ids = new Set()
  const geometries = new Set()
  for (const layer of manifest.layers) {
    const collection = validateGeoJson(JSON.parse(await readFile(resolve(directory, layer.file), 'utf8')), layer.id)
    assert.match(collection.attribution, /OpenStreetMap contributors/)
    assert.equal(collection.license, 'ODbL 1.0')
    for (const feature of collection.features) {
      assert.ok(!ids.has(feature.id), `${feature.id} appears in multiple layers`)
      ids.add(feature.id)
      const geometry = JSON.stringify(feature.geometry)
      assert.ok(!geometries.has(geometry), `${feature.id} duplicates another geometry`)
      geometries.add(geometry)
    }
  }
  const coastlines = JSON.parse(await readFile(resolve(directory, 'boundaries.geojson'), 'utf8'))
  assert.deepEqual(coastlines.features.map(feature => feature.id).sort(), ['way/113139131', 'way/431866286'])
  assert.ok(ids.size > 1000, 'building footprints and paths should be present')
})

test('GeoJSON validation rejects swapped coordinates, malformed rings and duplicates', () => {
  const point = { type: 'Feature', id: 'node/1', properties: { osmId: 'node/1' }, geometry: { type: 'Point', coordinates: [92.32, 20.62] } }
  const collection = { type: 'FeatureCollection', features: [point] }
  assert.equal(validateGeoJson(collection), collection)
  assert.throws(() => validateGeoJson({ ...collection, features: [{ ...point, geometry: { ...point.geometry, coordinates: [20.62, 92.32] } }] }), /longitude\/latitude order/)
  assert.throws(() => validateGeoJson({ ...collection, features: [point, point] }), /duplicate/)
  assert.throws(() => validateGeoJson({ ...collection, features: [{ ...point, geometry: { type: 'Polygon', coordinates: [[[92.32, 20.62], [92.33, 20.62], [92.33, 20.63], [92.32, 20.63]]] } }] }), /not closed/)
})

test('GeoJSON loading reports HTTP and invalid JSON failures', async () => {
  const layer = { file: 'roads.geojson', label: 'Roads' }
  await assert.rejects(loadGeoJsonLayer('/', layer, { fetcher: async () => ({ ok: false, status: 404 }) }), /HTTP 404/)
  await assert.rejects(loadGeoJsonLayer('/', layer, { fetcher: async () => ({ ok: true, json: async () => { throw Error('bad') } }) }), /Invalid JSON/)
})
