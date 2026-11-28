export async function renderGeographyLayer(viewer, Cesium, layer, collection, isCancelled = () => false) {
  const color = Cesium.Color.fromCssColorString(layer.color)
  const dataSource = await Cesium.GeoJsonDataSource.load(collection, {
    clampToGround: true,
    stroke: color,
    strokeWidth: layer.style === 'boundary' ? 3 : 2,
    fill: color.withAlpha(layer.style === 'area' ? 0.24 : 0.16),
  })
  for (const entity of dataSource.entities.values) {
    if (entity.billboard) entity.billboard = undefined
    if (entity.point || entity.position) {
      entity.point = new Cesium.PointGraphics({
        pixelSize: layer.style === 'place' ? 9 : 7,
        color,
        outlineColor: Cesium.Color.fromCssColorString('#073b43'),
        outlineWidth: 2,
        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      })
    }
    if (entity.polyline) {
      entity.polyline.material = color
      entity.polyline.width = layer.id === 'footpaths' ? 2 : 3
      entity.polyline.clampToGround = true
    }
    if (entity.polygon) {
      entity.polygon.material = color.withAlpha(layer.style === 'area' ? 0.22 : layer.style === 'boundary' ? 0.06 : 0.24)
      entity.polygon.outline = layer.style === 'place'
      entity.polygon.outlineColor = color
      entity.polygon.heightReference = Cesium.HeightReference.CLAMP_TO_GROUND
    }
  }
  if (layer.style === 'boundary') {
    for (const feature of collection.features) {
      if (feature.geometry.type !== 'Polygon') continue
      for (const ring of feature.geometry.coordinates) {
        dataSource.entities.add({
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArray(ring.flat()),
            width: 3, material: color, clampToGround: true,
          },
        })
      }
    }
  }
  if (isCancelled() || viewer.isDestroyed()) return null
  dataSource.show = layer.visible
  await viewer.dataSources.add(dataSource)
  if (isCancelled() || viewer.isDestroyed()) {
    if (!viewer.isDestroyed()) viewer.dataSources.remove(dataSource, true)
    return null
  }
  viewer.scene.requestRender()
  return dataSource
}
