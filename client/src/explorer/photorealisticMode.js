// An isolated, reversible coverage probe. Tile visibility alone does not prove
// that Saint Martin or Chera Dwip has textured buildings or vegetation.
import { describeProviderError } from './providerError.js'

export function createPhotorealisticMode(viewer, Cesium, ionToken, onStatus) {
  let tileset, removeFailure, removeVisible, timer, generation = 0, disposed = false
  let globeWasVisible = true
  let replacedGlobe = false

  function restore() {
    clearTimeout(timer)
    removeFailure?.()
    removeVisible?.()
    removeFailure = removeVisible = undefined
    if (!viewer.isDestroyed()) {
      if (replacedGlobe) viewer.scene.globe.show = globeWasVisible
      if (tileset) viewer.scene.primitives.remove(tileset)
      viewer.scene.requestRender()
    }
    tileset = undefined
    replacedGlobe = false
  }

  function disable(message = 'Previous map view restored; see active providers above.') {
    ++generation
    restore()
    if (!disposed) onStatus({ active: false, loading: false, message })
  }

  async function enable() {
    if (disposed || viewer.isDestroyed()) return
    const version = ++generation
    onStatus({ active: false, loading: true, message: 'Checking Google Photorealistic 3D Tiles access…' })
    try {
      // The installed helper caches a rejected asset endpoint promise. Resolve
      // the same ion-hosted Google asset explicitly so retries use this token.
      const resource = await Cesium.IonResource.fromAssetId(2275207, { accessToken: ionToken })
      const loaded = await Cesium.Cesium3DTileset.fromUrl(resource, {
        maximumScreenSpaceError: 16,
        cacheBytes: 128 * 1024 * 1024,
        maximumCacheOverflowBytes: 64 * 1024 * 1024,
        showCreditsOnScreen: true,
        enableCollision: true,
      })
      if (disposed || version !== generation || viewer.isDestroyed()) { loaded.destroy(); return }
      tileset = viewer.scene.primitives.add(loaded)
      globeWasVisible = viewer.scene.globe.show
      // The textured tiles replace the globe surface. World Terrain and Bing
      // imagery remain configured and resume when this mode is disabled.
      viewer.scene.globe.show = false
      replacedGlobe = true
      onStatus({ active: true, loading: true, message: 'Loading 3D tiles. Local buildings and vegetation coverage unverified.' })
      removeFailure = tileset.tileFailed.addEventListener(error => {
        if (version === generation) disable(`Photorealistic tiles failed (${describeProviderError(error)}). Previous map view restored.`)
      })
      removeVisible = tileset.tileVisible.addEventListener(() => {
        if (version !== generation) return
        clearTimeout(timer)
        removeVisible?.()
        removeVisible = undefined
        onStatus({ active: true, loading: false, message: 'Textured tiles visible. Check Saint Martin and Chera Dwip at several angles; buildings and vegetation coverage unverified.' })
      })
      timer = setTimeout(() => {
        if (version === generation) disable('No 3D tiles became visible. Previous map view restored.')
      }, 20000)
      viewer.scene.requestRender()
    } catch (error) {
      if (version === generation && !disposed) disable(`Photorealistic 3D unavailable (${describeProviderError(error)}). Previous map view unchanged.`)
    }
  }

  return { enable, disable, destroy() { disposed = true; ++generation; restore() } }
}
