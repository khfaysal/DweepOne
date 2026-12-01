import { ICON_PATHS } from '../../../shared/iconPaths.js'
import { CATEGORY_BY_ID } from './locationCategories.js'
import { POI_CATEGORY_BY_ID } from './poiData.js'

const iconCache = new Map()
export function markerImage(categoryId, selected = false) {
  const key = `${categoryId}:${selected}`
  if (!iconCache.has(key)) {
    const category = CATEGORY_BY_ID[categoryId] || POI_CATEGORY_BY_ID[categoryId]
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="56" viewBox="0 0 48 56"><path d="M24 54 17 43h14Z" fill="${selected ? '#ffffff' : category.color}"/><circle cx="24" cy="24" r="21" fill="#103d40" stroke="${selected ? '#ffffff' : category.color}" stroke-width="${selected ? 4 : 2}"/><g transform="translate(12 12)" fill="none" stroke="${category.color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON_PATHS[category.icon]}"/></g></svg>`
    iconCache.set(key, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
  }
  return iconCache.get(key)
}

export function createLocationMarkers(viewer, C, { onSelect, onCluster = () => {}, reducedMotion = false }) {
  const source = new C.CustomDataSource('DweepOne nearby places')
  const majorSource = new C.CustomDataSource('DweepOne island landmarks')
  const selectedSource = new C.CustomDataSource('Selected DweepOne location')
  let destroyed = false
  let records = new Map()
  source.clustering.enabled = true
  source.clustering.pixelRange = 52
  source.clustering.minimumClusterSize = 2
  source.clustering.clusterLabels = true
  const ready = Promise.all([viewer.dataSources.add(source), viewer.dataSources.add(majorSource), viewer.dataSources.add(selectedSource)]).then(() => {
    if (destroyed && !viewer.isDestroyed()) { viewer.dataSources.remove(source, true); viewer.dataSources.remove(majorSource, true); viewer.dataSources.remove(selectedSource, true) }
  })
  const removeCluster = source.clustering.clusterEvent.addEventListener((entities, cluster) => {
    cluster.billboard.show = false
    cluster.label.show = true
    cluster.label.text = String(entities.length)
    cluster.label.font = '600 15px sans-serif'
    cluster.label.fillColor = C.Color.fromCssColorString('#103d40')
    cluster.label.showBackground = true
    cluster.label.backgroundColor = C.Color.fromCssColorString('#f4cb78')
    cluster.label.backgroundPadding = new C.Cartesian2(12, 10)
    cluster.label.horizontalOrigin = C.HorizontalOrigin.CENTER
    cluster.label.verticalOrigin = C.VerticalOrigin.CENTER
    cluster.label.disableDepthTestDistance = Number.POSITIVE_INFINITY
    cluster.label.id = { locationCluster: entities.map(entity => entity.id) }
  })
  const click = new C.ScreenSpaceEventHandler(viewer.scene.canvas)
  click.setInputAction(event => {
    const picked = viewer.scene.pick(event.position)
    const id = picked?.id
    if (id?.locationCluster) {
      const members = id.locationCluster.map(key => records.get(key)).filter(Boolean)
      if (!members.length) return
      const sphere = C.BoundingSphere.fromPoints(members.map(location => position(location)))
      viewer.camera.flyToBoundingSphere(sphere, { duration: reducedMotion ? 0 : 0.7, offset: new C.HeadingPitchRange(0, C.Math.toRadians(-65), Math.max(450, sphere.radius * 4)) })
      onCluster(members)
      viewer.scene.requestRender()
    } else if (id?.properties?.locationId) {
      const location = records.get(id.properties.locationId.getValue(viewer.clock.currentTime))
      if (location) onSelect(location)
    }
  }, C.ScreenSpaceEventType.LEFT_CLICK)

  function position(location) { return C.Cartesian3.fromDegrees(location.coordinates.longitude, location.coordinates.latitude) }
  function entityOptions(location, selected) {
    const priority = selected ? 3 : location.priority || 1
    const labelRange = priority === 3 ? 100000 : priority === 2 ? 18000 : 4500
    return {
      id: location.id, name: location.name, position: position(location), properties: { locationId: location.id },
      billboard: {
        image: markerImage(location.placeCategory || location.category, selected), width: selected ? 48 : 38, height: selected ? 56 : 44,
        verticalOrigin: C.VerticalOrigin.BOTTOM, heightReference: C.HeightReference.CLAMP_TO_GROUND,
        disableDepthTestDistance: 8000,
        scaleByDistance: new C.NearFarScalar(400, selected ? 1.2 : 1, 30000, selected ? 0.9 : 0.7),
        distanceDisplayCondition: new C.DistanceDisplayCondition(0, priority === 3 ? 100000 : 35000),
      },
      label: { text: location.name, font: '600 14px "Noto Sans Bengali", sans-serif', fillColor: C.Color.WHITE,
        showBackground: true, backgroundColor: C.Color.fromCssColorString('#103d40').withAlpha(selected ? 1 : 0.9),
        pixelOffset: new C.Cartesian2(0, selected ? -68 : -53), horizontalOrigin: C.HorizontalOrigin.CENTER,
        heightReference: C.HeightReference.CLAMP_TO_GROUND, disableDepthTestDistance: 8000,
        scaleByDistance: new C.NearFarScalar(500, selected ? 1.1 : 1, 30000, 0.82),
        distanceDisplayCondition: new C.DistanceDisplayCondition(0, labelRange),
      },
    }
  }
  return {
    ready,
    setVisible(visible) {
      if (destroyed || viewer.isDestroyed()) return
      source.show = visible
      majorSource.show = visible
      selectedSource.show = visible
      viewer.scene.requestRender()
    },
    update(locations, selectedId) {
      if (destroyed || viewer.isDestroyed()) return
      records = new Map(locations.map(location => [location.id, location]))
      // Only marker entities change. The Viewer, terrain, imagery and buildings persist.
      for (const layer of [source, majorSource]) {
        layer.entities.suspendEvents()
        for (const entity of [...layer.entities.values]) {
          const location = records.get(entity.id)
          if (!location || entity.id === selectedId || (location.priority === 3) !== (layer === majorSource)) layer.entities.remove(entity)
          else if (entity.name !== location.name) { entity.name = location.name; entity.label.text = location.name }
        }
        for (const location of locations) if (location.id !== selectedId && (location.priority === 3) === (layer === majorSource) && !layer.entities.getById(location.id)) layer.entities.add(entityOptions(location, false))
        layer.entities.resumeEvents()
      }
      selectedSource.entities.removeAll()
      const selected = records.get(selectedId)
      if (selected) selectedSource.entities.add(entityOptions(selected, true))
      viewer.scene.requestRender()
    },
    flyTo(location) {
      if (destroyed || viewer.isDestroyed()) return
      viewer.camera.cancelFlight()
      if (viewer.scene.mode === C.SceneMode.SCENE2D) {
        viewer.camera.flyTo({ destination: C.Cartesian3.fromDegrees(location.coordinates.longitude, location.coordinates.latitude, 1700), duration: reducedMotion ? 0 : 0.8 })
      } else {
        const point = C.Cartographic.fromDegrees(location.coordinates.longitude, location.coordinates.latitude)
        let surfaceHeight = 0
        try { surfaceHeight = Math.max(viewer.scene.globe.getHeight(point) || 0, viewer.scene.sampleHeight?.(point) || 0) } catch { surfaceHeight = viewer.scene.globe.getHeight(point) || 0 }
        const anchor = C.Cartesian3.fromDegrees(location.coordinates.longitude, location.coordinates.latitude, surfaceHeight)
        viewer.camera.flyToBoundingSphere(new C.BoundingSphere(anchor, 120), { duration: reducedMotion ? 0 : 0.8, offset: new C.HeadingPitchRange(viewer.camera.heading, C.Math.toRadians(-55), 850) })
      }
      viewer.scene.requestRender()
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      removeCluster(); click.destroy()
      if (!viewer.isDestroyed()) { viewer.dataSources.remove(source, true); viewer.dataSources.remove(majorSource, true); viewer.dataSources.remove(selectedSource, true); viewer.scene.requestRender() }
      records.clear()
    },
  }
}
