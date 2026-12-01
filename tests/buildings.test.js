import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as Cesium from 'cesium'
import { buildingHeight, metres, prepareBuildings, replacedByModel } from '../src/client/src/explorer/buildingData.js'
import { eligibleLandmarks, validateLandmarks, loadLandmarkModel } from '../src/client/src/explorer/landmarkModels.js'
import { createBuildingLayers } from '../src/client/src/explorer/buildingLayers.js'

const ring = [[92.32, 20.62], [92.3201, 20.62], [92.3201, 20.6201], [92.32, 20.6201], [92.32, 20.62]]
const feature = (id = 'way/1', coordinates = [ring]) => ({ type: 'Feature', id, properties: { osmId: id }, geometry: { type: 'Polygon', coordinates } })
const collection = { type: 'FeatureCollection', features: [feature()] }
const approved = {
  id: 'fixture', name: 'Test model', category: 'ferry-terminal', enabled: true, visible: true,
  uri: 'models/test.glb', longitude: 92.32, latitude: 20.62, altitude: 1, altitudeReference: 'terrain',
  heading: 90, pitch: 0, roll: 0, scale: 2, near: 0, far: 5000,
  review: { status: 'approved', reference: 'test fixture', reviewedBy: 'test', reviewedAt: '2026-11-26' },
  license: { name: 'test', source: 'test fixture' }, replacesOsmIds: ['way/1'],
  exclusionBounds: { west: 92.3199, south: 20.6199, east: 92.3202, north: 20.6202 },
}

function fakeViewer(overrides = {}) {
  const primitives = []
  const entities = new Cesium.EntityCollection()
  const dataSources = new Cesium.DataSourceCollection()
  const scene = {
    canvas: {}, mode: Cesium.SceneMode.SCENE3D, requestRender() {},
    morphComplete: new Cesium.Event(), postRender: new Cesium.Event(), terrainProviderChanged: new Cesium.Event(), pick() {},
    primitives: {
      add(item) { primitives.push(item); queueMicrotask(() => { item.ready = true; item.readyEvent?.raiseEvent() }); return item },
      remove(item) { const index = primitives.indexOf(item); if (index < 0) return false; primitives.splice(index, 1); item.destroy(); return true },
    },
  }
  const viewer = { scene, entities, dataSources, clock: { currentTime: Cesium.JulianDate.now() },
    camera: { positionWC: Cesium.Cartesian3.fromDegrees(92.32, 20.62, 300), changed: new Cesium.Event() }, isDestroyed: () => false }
  const C = { ...Cesium, ScreenSpaceEventHandler: class { setInputAction() {} destroy() {} }, ...overrides }
  return { viewer, C, primitives }
}

test('height provenance separates surveyed, verified, OSM tagged, floor estimates, and unknowns', () => {
  assert.equal(metres('10 ft'), 3.048)
  for (const value of ['10;12', '-2', 'unknown', '3 stories', Infinity, '']) assert.equal(metres(value), null)
  assert.equal(buildingHeight({ height: '7.5 m', 'building:levels': '3' }).height, 7.5)
  assert.equal(buildingHeight({ height: '7.5 m' }).kind, 'tagged')
  assert.equal(buildingHeight({ 'building:levels': '2' }).height, 6)
  assert.match(buildingHeight({}).label, /assumed; floors unknown/)
  assert.equal(buildingHeight({ height: '900', 'building:levels': '-1' }).height, 3)
  assert.equal(buildingHeight({ heightReview: { status: 'verified', metres: 8 } }).kind, 'estimated')
  const heightReview = { status: 'verified', metres: 8, source: 'survey-123', method: 'survey', reviewedBy: 'reviewer', reviewedAt: '2026-11-26' }
  assert.equal(buildingHeight({ heightReview }).label, 'Surveyed height')
  assert.equal(buildingHeight({ heightReview: { ...heightReview, method: 'drawing' } }).label, 'Verified height')
})

test('footprint preparation validates island coordinates, preserves holes and rejects duplicate geometry', () => {
  const rotated = [ring[1], ring[2], ring[3], ring[0], ring[1]]
  const result = prepareBuildings({ ...collection, features: [feature(), feature('way/2', [rotated]), feature('way/3', [[...ring].reverse()])] })
  assert.equal(result.length, 1)
  assert.equal(prepareBuildings({ ...collection, features: [feature('way/4', [ring, ring])] })[0].geometry.coordinates.length, 2)
  assert.throws(() => prepareBuildings({ ...collection, features: [feature('way/5', [ring.map(([x, y]) => [y, x])])] }), /coordinate/)
  assert.throws(() => prepareBuildings(collection, { maxFeatures: 0 }), /budget/)
})

test('replacement bounds hide overlapping footprints even when OSM IDs differ', () => {
  assert.equal(replacedByModel(feature('way/9'), [approved]), true)
  assert.equal(replacedByModel(feature('way/9', [ring.map(([x, y]) => [x + .01, y])]), [approved]), false)
})

test('published snapshot has 1245 estimated buildings; production has no invented landmark models', async () => {
  const data = JSON.parse(await readFile('src/client/public/geography/buildings.geojson', 'utf8'))
  const buildings = prepareBuildings(data)
  assert.equal(buildings.length, 1245)
  assert.ok(buildings.every(building => building.heightInfo.kind === 'estimated'))
  const manifest = JSON.parse(await readFile('src/client/public/models/landmarks.json', 'utf8'))
  assert.deepEqual(eligibleLandmarks(manifest, false), [])
  assert.equal(eligibleLandmarks(manifest, true).length, 1)
})

test('landmark configuration refuses missing approval, bad placement, file traversal and overlapping models', () => {
  const manifest = model => ({ version: 1, models: [model] })
  assert.equal(eligibleLandmarks(manifest(approved)).length, 1)
  for (const patch of [{ longitude: 20.62 }, { scale: 0 }, { uri: 'models/../private.glb' }, { review: {} }, { license: {} }, { exclusionBounds: null }, { far: -1 }]) {
    assert.throws(() => validateLandmarks(manifest({ ...approved, ...patch })))
  }
  assert.throws(() => validateLandmarks({ version: 1, models: [approved, { ...approved, id: 'overlap' }] }), /Overlapping/)
})

test('local buildings use terrain-relative bases and roofs, distance limits, holes and clean unload', async () => {
  const { viewer, C } = fakeViewer()
  const layers = createBuildingLayers(viewer, C, { fetcher: async () => ({ ok: true, json: async () => collection }) })
  await layers.setSource('footprints')
  assert.equal(viewer.dataSources.length, 1)
  const source = viewer.dataSources.get(0)
  layers.setSuppressed(true)
  assert.equal(source.show, false)
  layers.setSuppressed(false)
  assert.equal(source.show, true)
  const entity = source.entities.getById('way/1')
  assert.equal(entity.polygon.height.getValue(), 0)
  assert.equal(entity.polygon.extrudedHeight.getValue(), 3)
  assert.equal(entity.polygon.heightReference.getValue(), C.HeightReference.RELATIVE_TO_GROUND)
  assert.equal(entity.polygon.extrudedHeightReference.getValue(), C.HeightReference.RELATIVE_TO_GROUND)
  assert.equal(entity.polygon.distanceDisplayCondition.getValue().far, 7000)
  viewer.scene.mode = C.SceneMode.SCENE2D
  viewer.scene.morphComplete.raiseEvent()
  assert.equal(source.show, false)
  await layers.setSource('off')
  assert.equal(viewer.dataSources.length, 0)
  layers.destroy()
  assert.equal(viewer.camera.changed.numberOfListeners, 0)
  assert.equal(viewer.scene.terrainProviderChanged.numberOfListeners, 0)
})

test('unloading during a pending footprint request cannot resurrect the layer', async () => {
  const { viewer, C } = fakeViewer()
  let finish
  const layers = createBuildingLayers(viewer, C, { fetcher: () => new Promise(resolve => { finish = resolve }) })
  const pending = layers.setSource('footprints')
  await layers.setSource('off')
  finish({ ok: true, json: async () => collection })
  await pending
  assert.equal(viewer.dataSources.length, 0)
  layers.destroy()
})

test('Cesium access failure automatically falls back; sources are never simultaneously mounted', async () => {
  const { viewer, C } = fakeViewer({ IonResource: { fromAssetId: async () => { throw new Error('access denied') } } })
  const states = []
  const layers = createBuildingLayers(viewer, C, { ionToken: 'test', fetcher: async () => ({ ok: true, json: async () => collection }), onStatus: state => states.push(state) })
  await layers.setSource('osm')
  assert.equal(viewer.dataSources.length, 1)
  assert.match(states.at(-1).message, /coverage not established/)
  layers.destroy()
})

test('successful Cesium source replaces footprints, respects distance and destroys its tileset on unload', async () => {
  let destroyed = 0, requestedAsset
  const tileset = { tileFailed: new Cesium.Event(), tileVisible: new Cesium.Event(), destroy() { destroyed++ } }
  const { viewer, C, primitives } = fakeViewer({ IonResource: { fromAssetId: async (id, options) => { requestedAsset = id; assert.equal(options.accessToken, 'test'); return { ion: true } } }, Cesium3DTileset: { fromUrl: async resource => { assert.equal(resource.ion, true); return tileset } } })
  const layers = createBuildingLayers(viewer, C, { ionToken: 'test', fetcher: async () => ({ ok: true, json: async () => collection }) })
  await layers.setSource('footprints')
  await layers.setSource('osm')
  assert.equal(requestedAsset, 96188)
  assert.equal(viewer.dataSources.length, 0)
  assert.equal(primitives.length, 1)
  tileset.tileVisible.raiseEvent()
  assert.equal(tileset.tileVisible.numberOfListeners, 0)
  viewer.camera.positionWC = C.Cartesian3.fromDegrees(92.32, 20.62, 20000)
  viewer.camera.changed.raiseEvent()
  assert.equal(tileset.show, false)
  await layers.setSource('off')
  assert.equal(destroyed, 1)
  assert.equal(primitives.length, 0)
  assert.equal(tileset.tileFailed.numberOfListeners, 0)
  layers.destroy()
})

test('a late Cesium tileset is destroyed after the user unloads the pending layer', async () => {
  let finish, destroyed = 0
  const { viewer, C, primitives } = fakeViewer({ IonResource: { fromAssetId: async () => ({ ion: true }) }, Cesium3DTileset: { fromUrl: () => new Promise(resolve => { finish = resolve }) } })
  const layers = createBuildingLayers(viewer, C, { ionToken: 'test' })
  const pending = layers.setSource('osm')
  await new Promise(resolve => setImmediate(resolve))
  await layers.setSource('off')
  finish({ destroy() { destroyed++ } })
  await pending
  assert.equal(primitives.length, 0)
  assert.equal(destroyed, 1)
  layers.destroy()
})

test('model loader applies placement, waits for readiness and destroys cancelled or unloaded models', async () => {
  let options, destroyed = 0
  const model = () => ({ readyEvent: new Cesium.Event(), errorEvent: new Cesium.Event(), destroy() { destroyed++ }, isDestroyed: () => false })
  const { viewer, C, primitives } = fakeViewer({ Model: { fromGltfAsync: async value => { options = value; return model() } } })
  const handle = await loadLandmarkModel(viewer, C, approved)
  assert.equal(options.url, '/models/test.glb')
  assert.equal(options.scale, 2)
  assert.equal(options.heightReference, Cesium.HeightReference.RELATIVE_TO_TERRAIN)
  assert.equal(options.distanceDisplayCondition.far, 5000)
  const actualPosition = Cesium.Matrix4.getTranslation(options.modelMatrix, new Cesium.Cartesian3())
  assert.ok(Cesium.Cartesian3.distance(actualPosition, Cesium.Cartesian3.fromDegrees(92.32, 20.62, 1)) < .001)
  assert.equal(primitives.length, 1)
  handle.destroy(); handle.destroy()
  assert.equal(destroyed, 1)
  assert.equal(primitives.length, 0)
  assert.equal(viewer.scene.postRender.numberOfListeners, 0)
  let cancelled = false
  C.Model.fromGltfAsync = async () => { cancelled = true; return model() }
  assert.equal(await loadLandmarkModel(viewer, C, approved, { isCancelled: () => cancelled }), null)
  assert.equal(destroyed, 2)
})

test('missing model preserves existing footprints; successful model replaces them and unload restores them', async () => {
  const manifest = { version: 1, models: [approved] }
  const { viewer, C } = fakeViewer({ Model: { fromGltfAsync: async () => { throw new Error('404') } } })
  const states = []
  const layers = createBuildingLayers(viewer, C, { fetcher: async url => ({ ok: true, json: async () => url.includes('landmarks') ? manifest : collection }), onStatus: state => states.push(state) })
  await layers.setSource('footprints')
  await layers.setModels(true)
  const building = viewer.dataSources.get(0).entities.getById('way/1')
  assert.equal(building.show, true)
  assert.match(states.at(-1).modelMessage, /Unavailable/)
  C.Model.fromGltfAsync = async () => ({ readyEvent: new Cesium.Event(), errorEvent: new Cesium.Event(), destroy() {}, isDestroyed: () => false })
  await layers.setModels(true)
  assert.equal(building.show, false)
  await layers.setModels(false)
  assert.equal(building.show, true)
  layers.destroy()
})
