import { startArrivalFlight } from './arrivalFlight'
import { useEffect, useRef, useState } from 'react'
import { ISLAND_MAP } from './islandMapConfig'
import { loadGeographyManifest, loadGeoJsonLayer } from './geographicData'
import { renderGeographyLayer } from './renderGeography'
import BuildingVisualization from './BuildingVisualization'
import { createPhotorealisticMode } from './photorealisticMode'
import { describeProviderError } from './providerError'
import WasteMapLayer from './WasteMapLayer'
import LocationExplorer from './LocationExplorer'
import { LOCATION_CATEGORIES } from './locationCategories'
import { Icon } from '../../../shared/Brand'
import 'cesium/Build/Cesium/Widgets/widgets.css'

const ionToken = import.meta.env.VITE_CESIUM_ION_TOKEN?.trim() || ''

function frameIsland(viewer, Cesium, duration = 0) {
  const { west, south, east, north } = ISLAND_MAP.frame
  if (viewer.scene.mode === Cesium.SceneMode.SCENE2D) {
    viewer.camera.flyTo({ destination: Cesium.Rectangle.fromDegrees(west, south, east, north), duration })
  } else {
    const points = [[west, south], [west, north], [east, south], [east, north]]
      .map(([longitude, latitude]) => Cesium.Cartesian3.fromDegrees(longitude, latitude))
    const sphere = Cesium.BoundingSphere.fromPoints(points)
    const aspect = viewer.scene.canvas.clientWidth / Math.max(1, viewer.scene.canvas.clientHeight)
    const portrait = aspect < 0.75
    const range = sphere.radius * (portrait ? 4.2 : 4.6)
    viewer.camera.flyToBoundingSphere(sphere, {
      duration,
      offset: new Cesium.HeadingPitchRange(0, Cesium.Math.toRadians(portrait ? -78 : ISLAND_MAP.initialPitchDegrees), range),
    })
  }
  viewer.scene.requestRender()
}

export default function CesiumViewer() {
  const shellRef = useRef(null)
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const flightRef = useRef(null)
  const arrivingRef = useRef(false)
  const [flying, setFlying] = useState(false)
  const cesiumRef = useRef(null)
  const geographicSourcesRef = useRef(new Map())
  const morphCleanupRef = useRef(null)
  const worldTerrainRef = useRef(null)
  const imageryVisibleRef = useRef(true)
  const terrainEnabledRef = useRef(true)
  const photorealisticRef = useRef(null)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState('loading')
  const [warnings, setWarnings] = useState([])
  const [imagerySource, setImagerySource] = useState('Bundled overview')
  const [terrainSource, setTerrainSource] = useState('Ellipsoid surface')
  const [mode, setMode] = useState('3D')
  const [heading, setHeading] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const [switchingMode, setSwitchingMode] = useState(false)
  const [geographyMeta, setGeographyMeta] = useState(null)
  const [geographyLayers, setGeographyLayers] = useState([])
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [imageryVisible, setImageryVisible] = useState(true)
  const [terrainEnabled, setTerrainEnabled] = useState(true)
  const [terrainAvailable, setTerrainAvailable] = useState(false)
  const [photorealistic, setPhotorealistic] = useState({ active: false, loading: false, message: 'Optional coverage test; buildings and vegetation unverified.' })
  const [markersVisible, setMarkersVisible] = useState(true)

  useEffect(() => {
    let cancelled = false
    let removeFirstRender, removeRenderError, removeCameraChanged, removeTileProgress, removeIonError, removeOsmError
    let removeTerrainReady, removeTerrainError, removeTerrainTileError, removeImageryProgress, removeTerrainProgress
    let osmLayer, ionLayer
    let renderIdleTimer
    let resizeObserver
    const geographyAbort = new AbortController()
    const container = containerRef.current
    const warn = message => { if (!cancelled) setWarnings(items => items.includes(message) ? items : [...items, message]) }
    const onFullscreenChange = () => { if (!cancelled) setFullscreen(document.fullscreenElement === shellRef.current) }
    document.addEventListener('fullscreenchange', onFullscreenChange)

    async function loadGeography(viewer, Cesium) {
      const baseUrl = import.meta.env.BASE_URL
      try {
        const manifest = await loadGeographyManifest(baseUrl, { signal: geographyAbort.signal })
        if (cancelled || viewer.isDestroyed()) return
        setGeographyMeta(manifest)
        // The location controller owns facility markers; no duplicate point layers.
        const layers = manifest.layers.filter(layer => ['boundaries', 'roads', 'footpaths'].includes(layer.id))
        setGeographyLayers(layers.map(layer => ({ ...layer, status: 'loading', count: 0 })))
        await Promise.all(layers.map(async layer => {
          try {
            const collection = await loadGeoJsonLayer(baseUrl, layer, { signal: geographyAbort.signal })
            if (cancelled || viewer.isDestroyed()) return
            const source = await renderGeographyLayer(viewer, Cesium, layer, collection, () => cancelled || geographyAbort.signal.aborted)
            if (!source) return
            geographicSourcesRef.current.set(layer.id, source)
            setGeographyLayers(items => items.map(item => item.id === layer.id
              ? { ...item, status: 'ready', count: collection.features.length } : item))
          } catch (error) {
            if (cancelled || geographyAbort.signal.aborted) return
            setGeographyLayers(items => items.map(item => item.id === layer.id
              ? { ...item, status: 'error', error: error.message } : item))
            warn(`The ${layer.label.toLowerCase()} layer could not load.`)
          }
        }))
      } catch (error) {
        if (!cancelled && !geographyAbort.signal.aborted) warn(`Geographic layers could not load: ${error.message}`)
      }
    }

    async function initialize() {
      setStatus('loading')
      setWarnings([])
      setGeographyLayers([])
      setGeographyMeta(null)
      setMode('3D')
      setSwitchingMode(false)
      setTerrainAvailable(false)
      setPhotorealistic({ active: false, loading: false, message: 'Optional coverage test; buildings and vegetation unverified.' })
      worldTerrainRef.current = null
      geographicSourcesRef.current.clear()
      try {
        const Cesium = await import('cesium')
        if (ionToken) Cesium.Ion.defaultAccessToken = ionToken
        const localImagery = await Cesium.TileMapServiceImageryProvider.fromUrl(
          Cesium.buildModuleUrl('Assets/Textures/NaturalEarthII'),
        )
        if (cancelled || !container || viewerRef.current) return

        const viewer = new Cesium.Viewer(container, {
          baseLayer: new Cesium.ImageryLayer(localImagery),
          baseLayerPicker: false, geocoder: Cesium.IonGeocodeProviderType.GOOGLE, animation: false, timeline: false,
          infoBox: false, selectionIndicator: false, navigationHelpButton: false,
          sceneModePicker: false, fullscreenButton: false,
          requestRenderMode: false, maximumRenderTimeChange: Infinity,
        })
        viewerRef.current = viewer
        cesiumRef.current = Cesium
        photorealisticRef.current = createPhotorealisticMode(viewer, Cesium, ionToken, setPhotorealistic)
        let lastWidth = container.clientWidth
        let lastHeight = container.clientHeight
        resizeObserver = new ResizeObserver(() => {
          if (cancelled || viewer.isDestroyed()) return
          const width = container.clientWidth
          const height = container.clientHeight
          if (width === lastWidth && height === lastHeight) return
          lastWidth = width
          lastHeight = height
          viewer.resize()
          // Resizing a panel or entering fullscreen must preserve the visitor's focus.
          viewer.scene.requestRender()
        })
        resizeObserver.observe(container)
        function renderUntilSettled() {
          if (cancelled || viewer.isDestroyed()) return
          viewer.scene.requestRenderMode = false
          clearTimeout(renderIdleTimer)
          renderIdleTimer = window.setTimeout(() => {
            if (cancelled || viewer.isDestroyed()) return
            if (!viewer.scene.globe.tilesLoaded) return renderUntilSettled()
            viewer.scene.requestRenderMode = true
            viewer.scene.requestRender()
          }, 1500)
        }
        removeTileProgress = viewer.scene.globe.tileLoadProgressEvent.addEventListener(renderUntilSettled)
        renderUntilSettled()
        viewer.scene.screenSpaceCameraController.minimumZoomDistance = ISLAND_MAP.minZoomMeters
        viewer.scene.screenSpaceCameraController.maximumZoomDistance = ISLAND_MAP.maxZoomMeters
        viewer.camera.percentageChanged = 0.02

        for (const [text, location, side] of [
          ["Saint Martin's Island", ISLAND_MAP.mainIsland, 'right'],
          ['Chera Dwip', ISLAND_MAP.cheraDwip, 'left'],
        ]) {
          viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(location.longitude, location.latitude),
            label: {
              text, font: '600 14px sans-serif', fillColor: Cesium.Color.WHITE,
              outlineColor: Cesium.Color.fromCssColorString('#073b43'), outlineWidth: 4,
              style: Cesium.LabelStyle.FILL_AND_OUTLINE,
              pixelOffset: new Cesium.Cartesian2(side === 'right' ? -6 : 6, -12),
              horizontalOrigin: side === 'right' ? Cesium.HorizontalOrigin.RIGHT : Cesium.HorizontalOrigin.LEFT,
              heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
          })
        }

        let guardingCamera = false
        removeCameraChanged = viewer.camera.changed.addEventListener(() => {
          if (cancelled || guardingCamera || arrivingRef.current) return
          renderUntilSettled()
          if (viewer.scene.mode !== Cesium.SceneMode.SCENE3D) return
          const camera = viewer.camera
          const position = camera.positionCartographic
          const longitude = Cesium.Math.toDegrees(position.longitude)
          const latitude = Cesium.Math.toDegrees(position.latitude)
          const bounds = ISLAND_MAP.navigation
          const clampedLongitude = Cesium.Math.clamp(longitude, bounds.west, bounds.east)
          const clampedLatitude = Cesium.Math.clamp(latitude, bounds.south, bounds.north)
          const clampedHeight = Cesium.Math.clamp(position.height, ISLAND_MAP.minZoomMeters, ISLAND_MAP.maxZoomMeters)
          if (longitude !== clampedLongitude || latitude !== clampedLatitude || position.height !== clampedHeight) {
            guardingCamera = true
            camera.setView({
              destination: Cesium.Cartesian3.fromDegrees(clampedLongitude, clampedLatitude, clampedHeight),
              orientation: { heading: camera.heading, pitch: camera.pitch, roll: camera.roll },
            })
            guardingCamera = false
          }
          setHeading(Math.round(Cesium.Math.toDegrees(camera.heading)))
        })
        removeRenderError = viewer.scene.renderError.addEventListener(() => {
          if (!cancelled) { flightRef.current?.dispose(); arrivingRef.current = false; setFlying(false); setStatus('error'); warn('The globe could not render on this device. Check WebGL support and try again.') }
        })
        removeFirstRender = viewer.scene.postRender.addEventListener(() => {
          removeFirstRender?.()
          removeFirstRender = undefined
          if (!cancelled) {
            setStatus('ready')
            setFlying(true)
            flightRef.current = startArrivalFlight(viewer, Cesium, {
              reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
              onComplete: () => {
                arrivingRef.current = false
                viewer.scene.screenSpaceCameraController.maximumZoomDistance = ISLAND_MAP.maxZoomMeters
                if (!cancelled) setFlying(false)
              },
            })
          }
        })
        arrivingRef.current = true
        viewer.scene.screenSpaceCameraController.maximumZoomDistance = 384_400_000
        viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(92.3226, 20.6275, 384_400_000) })
        viewer.scene.requestRender()
        void loadGeography(viewer, Cesium)

        function useOsmFallback() {
          if (cancelled || viewer.isDestroyed() || osmLayer) return
          try {
            const provider = new Cesium.OpenStreetMapImageryProvider({
              url: 'https://tile.openstreetmap.org/', maximumLevel: 18,
              credit: new Cesium.Credit('<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>', true),
            })
            osmLayer = viewer.imageryLayers.addImageryProvider(provider)
            osmLayer.show = imageryVisibleRef.current
            setImagerySource('OpenStreetMap map')
            removeOsmError = provider.errorEvent.addEventListener(error => {
              if (cancelled || viewer.isDestroyed()) return
              removeOsmError?.()
              removeOsmError = undefined
              viewer.imageryLayers.remove(osmLayer, true)
              osmLayer = undefined
              setImagerySource('Bundled overview')
              warn(`OpenStreetMap tiles failed (${describeProviderError(error)}); showing the bundled overview.`)
              viewer.scene.requestRender()
            })
            viewer.scene.requestRender()
          } catch (error) { warn(`Online map tiles unavailable (${describeProviderError(error)}); showing the bundled overview.`) }
        }

        if (!ionToken) {
          warn('Satellite imagery and World Terrain need a restricted Cesium ion token.')
          useOsmFallback()
        } else {
          try {
            setImagerySource('Bundled overview · Bing Maps Aerial loading')
            const provider = await Cesium.IonImageryProvider.fromAssetId(2, { accessToken: ionToken })
            if (cancelled || viewer.isDestroyed()) return
            ionLayer = viewer.imageryLayers.addImageryProvider(provider)
            ionLayer.show = imageryVisibleRef.current
            const markImageryReady = () => {
              if (!cancelled && !viewer.isDestroyed() && ionLayer && viewer.scene.globe.tilesLoaded) setImagerySource('Bing Maps Aerial (asset 2)')
            }
            removeImageryProgress = viewer.scene.globe.tileLoadProgressEvent.addEventListener(markImageryReady)
            removeIonError = provider.errorEvent.addEventListener(error => {
              if (cancelled || viewer.isDestroyed()) return
              removeIonError?.()
              removeImageryProgress?.()
              removeIonError = undefined
              viewer.imageryLayers.remove(ionLayer, true)
              ionLayer = undefined
              warn(`Bing Maps Aerial (asset 2) failed (${describeProviderError(error)}); showing OpenStreetMap.`)
              useOsmFallback()
            })
            viewer.scene.requestRender()
          } catch (error) {
            if (!cancelled) { warn(`Bing Maps Aerial (asset 2) could not load (${describeProviderError(error)}); showing OpenStreetMap.`); useOsmFallback() }
          }

          if (!cancelled && !viewer.isDestroyed()) {
            try {
              setTerrainSource('Ellipsoid surface · World Terrain loading')
              const terrain = Cesium.Terrain.fromWorldTerrain({ requestVertexNormals: true })
              removeTerrainError = terrain.errorEvent.addEventListener(error => {
                if (cancelled || viewer.isDestroyed()) return
                viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider()
                viewer.scene.globe.enableLighting = false
                worldTerrainRef.current = null
                setTerrainAvailable(false)
                setTerrainSource('Ellipsoid surface')
                warn(`World Terrain (asset 1) unavailable (${describeProviderError(error)}); using an ellipsoid surface.`)
              })
              removeTerrainReady = terrain.readyEvent.addEventListener(provider => {
                if (cancelled || viewer.isDestroyed()) return
                worldTerrainRef.current = provider
                setTerrainAvailable(true)
                if (terrainEnabledRef.current) setTerrainSource('Cesium World Terrain (loading tiles)')
                else { viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider(); setTerrainSource('Ellipsoid surface') }
                const noon = new Date()
                noon.setUTCHours(6, 0, 0, 0) // Simulated local noon keeps the island readable at night.
                viewer.clock.currentTime = Cesium.JulianDate.fromDate(noon)
                viewer.clock.shouldAnimate = false
                viewer.scene.globe.enableLighting = terrainEnabledRef.current
                removeTerrainTileError = provider.errorEvent.addEventListener(error => {
                  if (cancelled || viewer.isDestroyed()) return
                  viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider()
                  viewer.scene.globe.enableLighting = false
                  worldTerrainRef.current = null
                  setTerrainAvailable(false)
                  setTerrainSource('Ellipsoid surface')
                  warn(`World Terrain tiles failed (${describeProviderError(error)}); using an ellipsoid surface.`)
                })
                removeTerrainProgress = viewer.scene.globe.tileLoadProgressEvent.addEventListener(() => {
                  if (!cancelled && !viewer.isDestroyed() && viewer.terrainProvider === provider && viewer.scene.globe.tilesLoaded) setTerrainSource('Cesium World Terrain (asset 1)')
                })
                viewer.scene.requestRender()
              })
              viewer.scene.setTerrain(terrain)
            } catch (error) { setTerrainSource('Ellipsoid surface'); warn(`World Terrain could not start (${describeProviderError(error)}). Using an ellipsoid surface.`) }
          }
        }
      } catch {
        if (!cancelled) { setStatus('error'); warn('The map could not start. Check WebGL support and Cesium assets, then retry.') }
      }
    }

    initialize()
    return () => {
      cancelled = true
      flightRef.current?.dispose()
      flightRef.current = null
      arrivingRef.current = false
      geographyAbort.abort()
      clearTimeout(renderIdleTimer)
      resizeObserver?.disconnect()
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      removeFirstRender?.()
      removeRenderError?.()
      removeCameraChanged?.()
      removeTileProgress?.()
      removeIonError?.()
      removeImageryProgress?.()
      removeOsmError?.()
      removeTerrainReady?.()
      removeTerrainError?.()
      removeTerrainTileError?.()
      removeTerrainProgress?.()
      morphCleanupRef.current?.()
      morphCleanupRef.current = null
      worldTerrainRef.current = null
      photorealisticRef.current?.destroy()
      photorealisticRef.current = null
      if (viewerRef.current) {
        if (!viewerRef.current.isDestroyed()) viewerRef.current.destroy()
        viewerRef.current = null
        cesiumRef.current = null
      }
    }
  }, [attempt])

  function withViewer(action) {
    const viewer = viewerRef.current
    const Cesium = cesiumRef.current
    if (!viewer || !Cesium || viewer.isDestroyed()) return
    if (arrivingRef.current) flightRef.current?.skip()
    action(viewer, Cesium)
    viewer.scene.requestRender()
  }

  function toggleGeographyLayer(id) {
    const source = geographicSourcesRef.current.get(id)
    if (!source) return
    const visible = !source.show
    source.show = visible
    viewerRef.current?.scene.requestRender()
    setGeographyLayers(items => items.map(layer => layer.id === id ? { ...layer, visible } : layer))
  }

  function toggleImagery() {
    const next = !imageryVisibleRef.current
    imageryVisibleRef.current = next
    setImageryVisible(next)
    withViewer(viewer => {
      for (let index = 0; index < viewer.imageryLayers.length; index++) viewer.imageryLayers.get(index).show = next
    })
  }

  function toggleTerrain() {
    const provider = worldTerrainRef.current
    if (!provider) return
    const next = !terrainEnabledRef.current
    terrainEnabledRef.current = next
    setTerrainEnabled(next)
    withViewer((viewer, Cesium) => {
      viewer.terrainProvider = next ? provider : new Cesium.EllipsoidTerrainProvider()
      viewer.scene.globe.enableLighting = next
      setTerrainSource(next ? 'Cesium World Terrain (asset 1)' : 'Ellipsoid surface')
    })
  }

  function zoom(direction) {
    withViewer(viewer => {
      const height = viewer.camera.positionCartographic.height
      const available = direction === 'in' ? height - ISLAND_MAP.minZoomMeters : ISLAND_MAP.maxZoomMeters - height
      if (available <= 0) return
      const amount = Math.min(Math.max(100, height * 0.28), available)
      if (direction === 'in') viewer.camera.zoomIn(amount)
      else viewer.camera.zoomOut(amount)
    })
  }

  function changeOrientation(headingDelta, pitchDelta) {
    withViewer((viewer, Cesium) => {
      if (viewer.scene.mode !== Cesium.SceneMode.SCENE3D) return
      const camera = viewer.camera
      camera.setView({
        destination: camera.positionWC,
        orientation: {
          heading: camera.heading + Cesium.Math.toRadians(headingDelta),
          pitch: Cesium.Math.clamp(camera.pitch + Cesium.Math.toRadians(pitchDelta), Cesium.Math.toRadians(-85), Cesium.Math.toRadians(-25)),
          roll: 0,
        },
      })
    })
  }

  function resetNorth() {
    withViewer((viewer, Cesium) => {
      if (viewer.scene.mode !== Cesium.SceneMode.SCENE3D) return
      viewer.camera.setView({ destination: viewer.camera.positionWC,
        orientation: { heading: 0, pitch: viewer.camera.pitch, roll: 0 } })
      setHeading(0)
    })
  }

  function toggleMode() {
    withViewer((viewer, Cesium) => {
      if (switchingMode) return
      const next = viewer.scene.mode === Cesium.SceneMode.SCENE2D ? '3D' : '2D'
      if (next === '2D' && (photorealistic.active || photorealistic.loading)) photorealisticRef.current?.disable()
      setSwitchingMode(true)
      morphCleanupRef.current?.()
      const remove = viewer.scene.morphComplete.addEventListener(() => {
        remove()
        morphCleanupRef.current = null
        if (viewer.isDestroyed()) return
        setMode(next)
        setSwitchingMode(false)
        frameIsland(viewer, Cesium)
      })
      morphCleanupRef.current = remove
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.6
      if (next === '2D') viewer.scene.morphTo2D(duration)
      else viewer.scene.morphTo3D(duration)
    })
  }

  function togglePhotorealistic() {
    if (photorealistic.active || photorealistic.loading) photorealisticRef.current?.disable()
    else void photorealisticRef.current?.enable()
  }

  function inspectLocation(location, headingDegrees, range) {
    withViewer((viewer, Cesium) => {
      const target = ISLAND_MAP[location]
      viewer.camera.flyToBoundingSphere(new Cesium.BoundingSphere(
        Cesium.Cartesian3.fromDegrees(target.longitude, target.latitude), 250,
      ), {
        duration: 0.8,
        offset: new Cesium.HeadingPitchRange(Cesium.Math.toRadians(headingDegrees), Cesium.Math.toRadians(-55), range),
      })
    })
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === shellRef.current) await document.exitFullscreen()
      else await shellRef.current?.requestFullscreen()
      withViewer(viewer => viewer.resize())
    } catch { setWarnings(items => [...items, 'Fullscreen is unavailable in this browser.']) }
  }

  function keyboardMap(event) {
    if (event.target !== event.currentTarget) return
    if (event.key === '+' || event.key === '=') { event.preventDefault(); zoom('in') }
    else if (event.key === '-') { event.preventDefault(); zoom('out') }
    else if (event.key.toLowerCase() === 'n') { event.preventDefault(); resetNorth() }
    else if (event.key === 'Home') { event.preventDefault(); withViewer((viewer, C) => frameIsland(viewer, C)) }
    else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      withViewer(viewer => {
        const amount = Math.max(30, viewer.camera.positionCartographic.height * .08)
        const method = { ArrowLeft: 'moveLeft', ArrowRight: 'moveRight', ArrowUp: 'moveUp', ArrowDown: 'moveDown' }[event.key]
        viewer.camera[method](amount)
      })
    }
  }

  const isReady = status === 'ready' && !flying
  return <div className={`explorer-viewer-shell ${sidebarCollapsed && status !== 'error' ? 'is-sidebar-collapsed' : ''} ${photorealistic.active ? 'is-photorealistic' : ''}`} ref={shellRef}>
    <LocationExplorer viewer={viewerRef.current} Cesium={cesiumRef.current} mapReady={isReady} markersVisible={markersVisible} collapsed={sidebarCollapsed && status !== 'error'} onToggleSidebar={() => setSidebarCollapsed(value => !value)} onOpenSidebar={() => setSidebarCollapsed(false)} />
    <div className="explorer-map-stage">
    <div className="explorer-viewer" ref={containerRef} tabIndex={0} role="region" aria-label="Interactive map of Saint Martin's Island and Chera Dwip" aria-describedby="explorer-map-keyboard" onKeyDown={keyboardMap} />
    {isReady && <>
      <div className="explorer-map-badge"><span>SAINT MARTIN / BANGLADESH</span><strong>{mode === '3D' ? 'A different perspective.' : 'The island, at a glance.'}</strong><small>{photorealistic.active ? 'Google Photorealistic 3D Tiles · local detail unverified' : `${imageryVisible ? imagerySource : 'Imagery hidden'} · ${terrainSource}`}</small>{warnings.length > 0 && <small role="alert">{warnings.at(-1)}</small>}</div>
      <div className="explorer-controls" role="group" aria-label="Map controls">
        <button type="button" className="explorer-compass" onClick={resetNorth} disabled={mode === '2D'} aria-label="Reset compass to north" title="Reset compass to north"><span style={{ transform: `rotate(${-heading}deg)` }}>N ↑</span></button>
        <div className="explorer-control-row"><button type="button" onClick={() => zoom('in')} aria-label="Zoom in">+</button><button type="button" onClick={() => zoom('out')} aria-label="Zoom out">−</button></div>
        <details className="explorer-orientation"><summary>Rotate &amp; tilt</summary>
          <div className="explorer-control-row"><button type="button" onClick={() => changeOrientation(-15, 0)} disabled={mode === '2D'} aria-label="Rotate left">↶</button><button type="button" onClick={() => changeOrientation(15, 0)} disabled={mode === '2D'} aria-label="Rotate right">↷</button></div>
          <div className="explorer-control-row"><button type="button" onClick={() => changeOrientation(0, -10)} disabled={mode === '2D'} aria-label="Tilt down">↓</button><button type="button" onClick={() => changeOrientation(0, 10)} disabled={mode === '2D'} aria-label="Tilt up">↑</button></div>
        </details>
        <button type="button" onClick={() => withViewer((viewer, Cesium) => frameIsland(viewer, Cesium, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.8))}>Reset Island View</button>
        <button type="button" onClick={() => inspectLocation('mainIsland', 0, 2500)} disabled={mode === '2D' || photorealistic.active}>Inspect building extrusion</button>
        <div className="explorer-control-row"><button type="button" onClick={toggleMode} disabled={switchingMode}>{switchingMode ? 'Switching…' : mode === '3D' ? '2D map' : '3D view'}</button><button type="button" onClick={toggleFullscreen}>{fullscreen ? 'Exit full screen' : 'Full screen'}</button></div>
        <button type="button" onClick={togglePhotorealistic} disabled={!ionToken || mode === '2D'}>{photorealistic.active || photorealistic.loading ? 'Restore aerial map' : 'Test Photorealistic 3D'}</button>
        <small role="status">{photorealistic.message}</small>
        {photorealistic.active && <details className="explorer-orientation"><summary>Coverage views</summary>
          <button type="button" onClick={() => inspectLocation('mainIsland', 0, 6500)}>Main island · wide</button>
          <button type="button" onClick={() => inspectLocation('mainIsland', 180, 2500)}>Main island · reverse</button>
          <button type="button" onClick={() => inspectLocation('cheraDwip', 0, 3000)}>Chera Dwip · wide</button>
          <button type="button" onClick={() => inspectLocation('cheraDwip', 180, 1200)}>Chera Dwip · reverse</button>
        </details>}
      </div>
      <details className="explorer-layer-panel" name="explorer-map-tools">
        <summary><Icon name="island" size={18} />Map layers &amp; legend</summary>
        <div className="explorer-layer-list">
          <label><input type="checkbox" checked={imageryVisible} onChange={toggleImagery} /><span>Imagery <small>({imagerySource})</small></span></label>
          <label title={terrainAvailable ? '' : 'A Cesium World Terrain token and loaded provider are required'}><input type="checkbox" checked={terrainAvailable && terrainEnabled} disabled={!terrainAvailable} onChange={toggleTerrain} /><span>World Terrain <small>({terrainAvailable ? terrainEnabled ? 'on' : 'off' : 'unavailable'})</small></span></label>
          <BuildingVisualization viewer={viewerRef.current} Cesium={cesiumRef.current} ionToken={ionToken} geographicSources={geographicSourcesRef.current} geographyRevision={geographyLayers.filter(layer => layer.status === 'ready').length} photorealisticActive={photorealistic.active} />
          <WasteMapLayer viewer={viewerRef.current} Cesium={cesiumRef.current} />
          {geographyMeta && <p>Extracted {geographyMeta.retrievedAt}. {geographyMeta.verification}.</p>}
          {geographyLayers.length === 0 && <p>Loading local map data…</p>}
          {geographyLayers.map(layer => <label key={layer.id} title={layer.error || ''}>
            <input type="checkbox" checked={layer.visible} disabled={layer.status !== 'ready'} onChange={() => toggleGeographyLayer(layer.id)} />
            <span className="explorer-layer-swatch" style={{ background: layer.color }} />
            <span>{layer.label} <small>{layer.status === 'ready' ? `(${layer.count})` : layer.status === 'error' ? '(unavailable)' : '(loading)'}</small></span>
          </label>)}
          <label><input type="checkbox" checked={markersVisible} onChange={event => setMarkersVisible(event.target.checked)} /><span>Available POI markers</span></label>
          <div className="explorer-marker-legend"><strong>Location markers</strong>{LOCATION_CATEGORIES.map(category => <span key={category.id} style={{ color: category.color }}><Icon name={category.icon} size={18} />{category.label}</span>)}<p>Numbers group nearby places. A white outline marks your selection. Filter categories in the place browser.</p></div>
        </div>
      </details>
      <details className="explorer-source-panel" name="explorer-map-tools"><summary>Map sources &amp; help</summary><div><p>{imagerySource} · {terrainSource}</p>{warnings.length > 0 && <p>{warnings.join(' ')}</p>}<p id="explorer-map-keyboard">Keyboard: focus the map, use arrow keys to pan, + / − to zoom, N for north and Home to reset. Search and the place list offer keyboard access to every location.</p><p>Touch: drag to pan, pinch to zoom. Use the controls to tilt and rotate.</p><p>Building heights may be illustrative. This preview is not a navigation chart.</p></div></details>
      <div className="explorer-data-credit">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL</a>{geographyMeta ? ` · Extracted ${geographyMeta.retrievedAt}` : ''}</div>
    </>}
    {status === 'ready' && flying && <div className="explorer-arrival">
      <span role="status">Arriving at Saint Martin…</span>
      <button type="button" onClick={() => flightRef.current?.skip()}>Skip flight</button>
    </div>}
    {status === 'loading' && <div className="explorer-status" role="status"><span className="explorer-spinner" />Preparing your island view…<small>You can browse places while the map loads.</small></div>}
    {status === 'error' && <div className="explorer-status explorer-status-error" role="alert">
      <p>{warnings.at(-1)}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Retry map</button>
    </div>}
    </div>
  </div>
}
