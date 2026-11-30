import { BUILDINGS } from './buildingConfig.js'
import { prepareBuildings, replacedByModel } from './buildingData.js'
import { eligibleLandmarks, loadLandmarkModel } from './landmarkModels.js'
import { loadGeoJsonLayer } from './geographicData.js'
import { ISLAND_MAP } from './islandMapConfig.js'
import { describeProviderError } from './providerError.js'

export function createBuildingLayers(viewer, C, {
  baseUrl = '/', ionToken = '', development = false, config = BUILDINGS,
  fetcher = fetch, onStatus = () => {}, onSelection = () => {}, geographicSources = new Map(),
} = {}) {
  let disposed = false, generation = 0, modelGeneration = 0
  let source, tileset, abort, modelAbort
  let buildings = [], models = [], removeTileError, removeTileVisible
  let selectedSource = 'off'
  let modelEnabled = false
  let suppressed = false
  const center = C.Cartesian3.fromDegrees(ISLAND_MAP.mainIsland.longitude, ISLAND_MAP.mainIsland.latitude)
  const report = patch => { if (!disposed) onStatus(patch) }
  const requestRender = () => { if (!viewer.isDestroyed()) viewer.scene.requestRender() }
  const active = () => !disposed && !viewer.isDestroyed()

  function updateVisibility() {
    if (!active()) return
    const in3d = viewer.scene.mode === C.SceneMode.SCENE3D && !suppressed
    const distance = C.Cartesian3.distance(viewer.camera.positionWC, center)
    if (source) source.show = in3d
    if (tileset) tileset.show = in3d && distance >= config.near && distance <= config.far
    const replacements = []
    for (const handle of models) {
      const model = handle.config
      const distanceToModel = C.Cartesian3.distance(viewer.camera.positionWC, C.Cartesian3.fromDegrees(model.longitude, model.latitude, model.altitude))
      const visible = in3d && modelEnabled && selectedSource !== 'osm' && distanceToModel >= model.near && distanceToModel <= model.far
      handle.setVisible(visible)
      if (visible && !model.developmentOnly) replacements.push(model)
    }
    if (source) for (const building of buildings) {
      const entity = source.entities.getById(building.id)
      if (entity) entity.show = !replacedByModel(building, replacements)
    }
    // Facility polygons can describe the same building as an approved model.
    for (const [layerId, dataSource] of geographicSources) {
      if (!['lodging', 'restaurants', 'ferries', 'attractions', 'emergency'].includes(layerId)) continue
      for (const entity of dataSource.entities.values) {
        if (!entity.polygon) continue
        const hierarchy = entity.polygon.hierarchy?.getValue(viewer.clock.currentTime)
        if (!hierarchy) continue
        const ring = hierarchy.positions.map(p => {
          const cartographic = C.Cartographic.fromCartesian(p)
          return [C.Math.toDegrees(cartographic.longitude), C.Math.toDegrees(cartographic.latitude)]
        })
        entity.show = !replacedByModel({ id: entity.id, geometry: { type: 'Polygon', coordinates: [ring] } }, replacements)
      }
    }
    requestRender()
  }

  const removeCamera = viewer.camera.changed.addEventListener(updateVisibility)
  const removeMorph = viewer.scene.morphComplete.addEventListener(updateVisibility)
  const removeTerrain = viewer.scene.terrainProviderChanged.addEventListener(requestRender)
  const picker = new C.ScreenSpaceEventHandler(viewer.scene.canvas)
  picker.setInputAction(event => {
    const picked = viewer.scene.pick(event.position)
    const id = picked?.id
    if (id?.properties?.buildingSummary) onSelection(id.properties.buildingSummary.getValue(viewer.clock.currentTime))
    else if (id?.landmark) onSelection(`${id.landmark.name} · approved reference model · ${id.landmark.license.name}`)
    else if (picked?.primitive === tileset) onSelection('Cesium OSM building · OSM-derived geometry; heights may be estimated, not surveyed')
    else onSelection('')
  }, C.ScreenSpaceEventType.LEFT_CLICK)

  function clearBuildings() {
    abort?.abort()
    removeTileError?.()
    removeTileError = undefined
    removeTileVisible?.()
    removeTileVisible = undefined
    if (active()) {
      if (source) viewer.dataSources.remove(source, true)
      if (tileset) viewer.scene.primitives.remove(tileset)
    }
    source = undefined
    tileset = undefined
    buildings = []
    onSelection('')
    requestRender()
  }

  async function setSource(next) {
    if (!active()) return
    if (!['off', 'footprints', 'osm'].includes(next)) throw new Error('Unknown buildings source')
    const version = ++generation
    clearBuildings()
    selectedSource = next
    if (next === 'osm') setModels(false)
    report({ source: next, loading: next !== 'off', count: 0, message: next === 'off' ? 'Buildings unloaded.' : 'Loading buildings…' })
    if (next === 'off') return
    const current = () => active() && generation === version
    abort = new AbortController()
    try {
      if (next === 'osm') {
        if (!ionToken) throw new Error('Cesium OSM Buildings needs a token with asset 96188 access')
        // Exclusive source selection prevents streamed OSM and local footprint overlap.
        const resource = await C.IonResource.fromAssetId(96188, { accessToken: ionToken })
        if (!current()) return
        const loaded = await C.Cesium3DTileset.fromUrl(resource, {
          maximumScreenSpaceError: config.maximumScreenSpaceError,
          cacheBytes: config.cacheBytes, maximumCacheOverflowBytes: config.cacheBytes / 2,
          enableShowOutline: false, showOutline: false, shadows: C.ShadowMode.DISABLED,
        })
        if (!current()) { loaded.destroy(); return }
        tileset = viewer.scene.primitives.add(loaded)
        tileset.style = new C.Cesium3DTileStyle({ color: `color('${config.colors.estimated}')` })
        removeTileError = tileset.tileFailed.addEventListener(() => {
          if (!current()) return
          void setSource('footprints').then(() => report({ message: 'Cesium building tiles failed; showing local estimated footprints.' }))
        })
        removeTileVisible = tileset.tileVisible.addEventListener(() => {
          if (!current()) return
          removeTileVisible?.()
          removeTileVisible = undefined
          report({ loading: false, message: 'Cesium OSM Buildings (asset 96188) rendering visible tiles; island coverage and heights remain unverified.' })
        })
        report({ loading: true, message: 'Cesium OSM Buildings (asset 96188) loaded; waiting for visible tiles.' })
      } else {
        const collection = await loadGeoJsonLayer(baseUrl, { file: 'buildings.geojson', label: '3D buildings' }, { signal: abort.signal, fetcher })
        if (!current()) return
        buildings = prepareBuildings(collection, config)
        const dataSource = new C.CustomDataSource('Local 3D buildings')
        dataSource.entities.suspendEvents()
        for (const building of buildings) {
          const { heightInfo, geometry, properties } = building
          const ring = geometry.coordinates[0]
          const longitude = ring.slice(0, -1).reduce((sum, p) => sum + p[0], 0) / (ring.length - 1)
          const latitude = ring.slice(0, -1).reduce((sum, p) => sum + p[1], 0) / (ring.length - 1)
          const summary = `${properties.name || 'Mapped building'} · ${heightInfo.label} · ${heightInfo.height.toFixed(1)} m · ${building.id} · footprint not surveyed`
          dataSource.entities.add({
            id: building.id, name: summary,
            properties: { buildingSummary: summary },
            position: C.Cartesian3.fromDegrees(longitude, latitude, heightInfo.height),
            polygon: {
              hierarchy: new C.PolygonHierarchy(C.Cartesian3.fromDegreesArray(ring.flat()), geometry.coordinates.slice(1).map(hole => new C.PolygonHierarchy(C.Cartesian3.fromDegreesArray(hole.flat())))),
              height: 0, extrudedHeight: heightInfo.height,
              // Cesium 1.147 offsets BOTH polygon faces only with RELATIVE_TO_GROUND.
              // No streamed 3D Tiles coexist with this source; ground is the terrain.
              heightReference: C.HeightReference.RELATIVE_TO_GROUND,
              extrudedHeightReference: C.HeightReference.RELATIVE_TO_GROUND,
              material: C.Color.fromCssColorString(config.colors[heightInfo.kind]), outline: false,
              shadows: C.ShadowMode.DISABLED, distanceDisplayCondition: new C.DistanceDisplayCondition(config.near, config.far),
            },
          })
        }
        dataSource.entities.resumeEvents()
        await viewer.dataSources.add(dataSource)
        if (!current()) { if (!viewer.isDestroyed()) viewer.dataSources.remove(dataSource, true); return }
        source = dataSource
        const estimated = buildings.filter(b => b.heightInfo.kind === 'estimated').length
        report({ loading: false, count: buildings.length, message: `${buildings.length} mapped footprints · ${estimated} estimated heights. Click a building for its height basis.` })
      }
      updateVisibility()
    } catch (error) {
      if (!current()) return
      if (next === 'osm') {
        await setSource('footprints')
        if (active() && selectedSource === 'footprints') report({ message: `${describeProviderError(error)}. Using local footprints; Cesium coverage not established.` })
      } else report({ loading: false, message: `Buildings unavailable: ${error.message}` })
    }
  }

  async function setModels(enabled) {
    const version = ++modelGeneration
    modelEnabled = enabled
    modelAbort?.abort()
    models.forEach(handle => handle.destroy())
    models = []
    updateVisibility()
    report({ modelsEnabled: enabled, modelsLoading: enabled, modelCount: 0, modelMessage: enabled ? 'Loading available landmark models…' : 'Landmark models unloaded.' })
    if (!enabled || !active()) return
    if (selectedSource === 'osm') await setSource('footprints')
    const current = () => active() && modelGeneration === version && modelEnabled
    modelAbort = new AbortController()
    try {
      const response = await fetcher(`${baseUrl}models/landmarks.json`, { signal: modelAbort.signal })
      if (!response.ok) throw new Error(`Landmark manifest HTTP ${response.status}`)
      const candidates = eligibleLandmarks(await response.json(), development)
      if (!current()) return
      const errors = []
      // Sequential loads cap memory/network pressure for Blender assets.
      for (const candidate of candidates) {
        if (!current()) return
        try {
          const handle = await loadLandmarkModel(viewer, C, candidate, { baseUrl, development, isCancelled: () => !current() })
          if (handle) { models.push(handle); updateVisibility() }
        } catch { errors.push(candidate.name) }
      }
      if (!current()) return
      report({ modelsLoading: false, modelCount: models.length, modelMessage: `${models.length} models loaded.${!candidates.length ? ' No approved landmark models are available.' : ''}${development ? ' Development placeholders are excluded from production.' : ''}${errors.length ? ` Unavailable: ${errors.join(', ')}; original footprints retained.` : ''}` })
    } catch (error) {
      if (current()) report({ modelsLoading: false, modelMessage: `Landmark models unavailable: ${error.message}` })
    }
  }

  return {
    setSource, setModels, updateVisibility,
    setSuppressed(value) { suppressed = value; updateVisibility() },
    destroy() {
      ++generation
      ++modelGeneration
      modelAbort?.abort()
      models.forEach(handle => handle.destroy())
      models = []
      updateVisibility()
      clearBuildings()
      disposed = true
      removeCamera(); removeMorph(); removeTerrain(); picker.destroy()
    },
  }
}
