import { overlaps } from './buildingData.js'

const categories = new Set(['ferry-terminal', 'approved-resort', 'tourist-information', 'development'])

export function validateLandmarks(manifest) {
  if (manifest?.version !== 1 || !Array.isArray(manifest.models)) throw new Error('Invalid landmark manifest')
  const ids = new Set()
  const occupied = []
  for (const model of manifest.models) {
    if (!/^[a-z0-9-]+$/.test(model.id || '') || ids.has(model.id)) throw new Error('Invalid or duplicate landmark ID')
    ids.add(model.id)
    if (!categories.has(model.category) || typeof model.enabled !== 'boolean') throw new Error(`Invalid landmark ${model.id}`)
    if (!model.enabled) continue // Pending slots have no invented coordinates or assets.
    if (!model.name || !Number.isFinite(model.longitude) || !Number.isFinite(model.latitude) || model.longitude < 92.30 || model.longitude > 92.35 || model.latitude < 20.56 || model.latitude > 20.65) throw new Error(`Invalid coordinates for ${model.id}`)
    for (const key of ['altitude', 'heading', 'pitch', 'roll', 'scale', 'near', 'far']) {
      if (!Number.isFinite(model[key])) throw new Error(`Invalid ${key} for ${model.id}`)
    }
    if (model.scale <= 0 || model.scale > 1000 || model.near < 0 || model.far <= model.near || !['terrain', 'ellipsoid'].includes(model.altitudeReference) || typeof model.visible !== 'boolean') throw new Error(`Invalid placement for ${model.id}`)
    if (model.developmentOnly === true) {
      if (model.placeholder !== true || model.uri) throw new Error('Development placeholders must use abstract geometry')
      continue
    }
    if (model.placeholder || !/^models\/[a-zA-Z0-9_./-]+\.(glb|gltf)$/.test(model.uri || '') || model.uri.includes('..')) throw new Error(`Invalid model file for ${model.id}`)
    if (model.review?.status !== 'approved' || !model.review.reference || !model.review.reviewedBy || !model.review.reviewedAt || !model.license?.name || !model.license?.source) throw new Error(`Missing model approval/license for ${model.id}`)
    const b = model.exclusionBounds
    if (!b || !['west', 'south', 'east', 'north'].every(k => Number.isFinite(b[k])) || b.west >= b.east || b.south >= b.north || b.west < 92.30 || b.east > 92.35 || b.south < 20.56 || b.north > 20.65 || model.longitude < b.west || model.longitude > b.east || model.latitude < b.south || model.latitude > b.north) throw new Error(`Missing/invalid replacement bounds for ${model.id}`)
    if (!Array.isArray(model.replacesOsmIds) || !model.replacesOsmIds.every(id => /^(node|way|relation)\/\d+$/.test(id))) throw new Error(`Invalid replacement IDs for ${model.id}`)
    if (model.visible) {
      if (occupied.some(other => overlaps(other.exclusionBounds, b) || other.replacesOsmIds.some(id => model.replacesOsmIds.includes(id)))) throw new Error(`Overlapping landmark replacements: ${model.id}`)
      occupied.push(model)
    }
  }
  return manifest
}

export function eligibleLandmarks(manifest, development = false) {
  return validateLandmarks(manifest).models.filter(model => model.enabled && model.visible && (!model.developmentOnly || development))
}

// Reusable outside the explorer: callers own the returned handle and must destroy it.
export async function loadLandmarkModel(viewer, Cesium, config, { baseUrl = '/', development = false, isCancelled = () => false } = {}) {
  const [model] = eligibleLandmarks({ version: 1, models: [config] }, development)
  if (!model || isCancelled() || viewer.isDestroyed()) return null
  const position = Cesium.Cartesian3.fromDegrees(model.longitude, model.latitude, model.altitude)
  const rotation = new Cesium.HeadingPitchRoll(...['heading', 'pitch', 'roll'].map(key => Cesium.Math.toRadians(model[key])))
  const heightReference = model.altitudeReference === 'terrain' ? Cesium.HeightReference.RELATIVE_TO_TERRAIN : Cesium.HeightReference.NONE
  const distanceDisplayCondition = new Cesium.DistanceDisplayCondition(model.near, model.far)
  let primitive, entity, removeError
  if (model.developmentOnly) {
    entity = viewer.entities.add({
      id: `landmark-${model.id}`, name: 'DEVELOPMENT PLACEHOLDER · not a real landmark',
      position, orientation: Cesium.Transforms.headingPitchRollQuaternion(position, rotation),
      box: { dimensions: new Cesium.Cartesian3(6 * model.scale, 6 * model.scale, 6 * model.scale), material: Cesium.Color.MAGENTA.withAlpha(0.6), heightReference, distanceDisplayCondition },
      label: { text: 'DEVELOPMENT PLACEHOLDER\nNot a real landmark', font: '14px sans-serif', pixelOffset: new Cesium.Cartesian2(0, -40), heightReference, distanceDisplayCondition },
    })
  } else {
    primitive = await Cesium.Model.fromGltfAsync({
      url: `${baseUrl}${model.uri}`, modelMatrix: Cesium.Transforms.headingPitchRollToFixedFrame(position, rotation),
      scale: model.scale, heightReference, scene: viewer.scene, distanceDisplayCondition,
      allowPicking: true, id: { landmark: model }, shadows: Cesium.ShadowMode.DISABLED,
      incrementallyLoadTextures: false, maximumScale: model.scale,
    })
    if (isCancelled() || viewer.isDestroyed()) { primitive.destroy(); return null }
    // Wait until the first render succeeds before hiding replacement footprints.
    // fromGltfAsync resolves before readyEvent in Cesium 1.147.
    viewer.scene.primitives.add(primitive)
    try {
      await new Promise((resolve, reject) => {
        let removeReady, removeRender, timer
        const cleanup = () => { removeReady?.(); removeError?.(); removeRender?.(); clearTimeout(timer) }
        removeReady = primitive.readyEvent.addEventListener(() => { cleanup(); resolve() })
        removeError = primitive.errorEvent.addEventListener(() => { cleanup(); reject(new Error(`Cannot render ${model.id}`)) })
        removeRender = viewer.scene.postRender.addEventListener(() => {
          if (isCancelled() || viewer.isDestroyed()) { cleanup(); reject(new Error('Model load cancelled')); return }
          viewer.scene.requestRender()
        })
        timer = setTimeout(() => { cleanup(); reject(new Error(`Model readiness timed out: ${model.id}`)) }, 15000)
        if (primitive.ready) { cleanup(); resolve() }
        viewer.scene.requestRender()
      })
    } catch (error) {
      if (!viewer.isDestroyed()) viewer.scene.primitives.remove(primitive)
      else if (!primitive.isDestroyed()) primitive.destroy()
      throw error
    }
    if (isCancelled() || viewer.isDestroyed()) {
      if (!viewer.isDestroyed()) viewer.scene.primitives.remove(primitive)
      else if (!primitive.isDestroyed()) primitive.destroy()
      return null
    }
  }
  let destroyed = false
  return {
    config: model,
    setVisible(visible) { if (!destroyed) { if (primitive) primitive.show = visible; if (entity) entity.show = visible } },
    destroy() {
      if (destroyed) return
      destroyed = true
      removeError?.()
      if (!viewer.isDestroyed()) {
        if (primitive) viewer.scene.primitives.remove(primitive)
        if (entity) viewer.entities.remove(entity)
        viewer.scene.requestRender()
      }
    },
  }
}
