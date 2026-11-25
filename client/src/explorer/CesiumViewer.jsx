import { useEffect, useRef, useState } from 'react'
import { ISLAND_MAP } from './islandMapConfig'
import { loadGeographyManifest, loadGeoJsonLayer } from './geographicData'
import { renderGeographyLayer } from './renderGeography'
import BuildingVisualization from './BuildingVisualization'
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
    const range = sphere.radius * (portrait ? 2.9 : 3.4)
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
  const cesiumRef = useRef(null)
  const geographicSourcesRef = useRef(new Map())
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

  useEffect(() => {
    let cancelled = false
    let removeFirstRender, removeRenderError, removeCameraChanged, removeTileProgress, removeIonError, removeOsmError
    let removeTerrainReady, removeTerrainError, removeTerrainTileError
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
        // Buildings belong to the 3D controller; never draw a duplicate flat layer.
        const layers = manifest.layers.filter(layer => layer.id !== 'buildings')
        setGeographyLayers(layers.map(layer => ({ ...layer, status: 'loading', count: 0 })))
        await Promise.all(layers.map(async layer => {
          try {
            const collection = await loadGeoJsonLayer(baseUrl, layer, { signal: geographyAbort.signal })
            if (cancelled || viewer.isDestroyed()) return
            const source = await renderGeographyLayer(viewer, Cesium, layer, collection)
            if (cancelled || viewer.isDestroyed()) return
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
      geographicSourcesRef.current.clear()
      try {
        const Cesium = await import('cesium')
        const localImagery = await Cesium.TileMapServiceImageryProvider.fromUrl(
          Cesium.buildModuleUrl('Assets/Textures/NaturalEarthII'),
        )
        if (cancelled || !container || viewerRef.current) return

        const viewer = new Cesium.Viewer(container, {
          baseLayer: new Cesium.ImageryLayer(localImagery),
          baseLayerPicker: false, geocoder: false, animation: false, timeline: false,
          infoBox: false, selectionIndicator: false, navigationHelpButton: false,
          sceneModePicker: false, fullscreenButton: false,
          requestRenderMode: false, maximumRenderTimeChange: Infinity,
        })
        viewerRef.current = viewer
        cesiumRef.current = Cesium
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
          frameIsland(viewer, Cesium)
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
          if (cancelled || guardingCamera) return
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
          setHeading(Cesium.Math.toDegrees(camera.heading))
        })
        removeRenderError = viewer.scene.renderError.addEventListener(() => {
          if (!cancelled) { setStatus('error'); warn('The globe could not render on this device. Check WebGL support and try again.') }
        })
        removeFirstRender = viewer.scene.postRender.addEventListener(() => {
          removeFirstRender?.()
          removeFirstRender = undefined
          if (!cancelled) setStatus('ready')
        })
        frameIsland(viewer, Cesium)
        void loadGeography(viewer, Cesium)

        function useOsmFallback() {
          if (cancelled || viewer.isDestroyed() || osmLayer) return
          try {
            const provider = new Cesium.OpenStreetMapImageryProvider({
              url: 'https://tile.openstreetmap.org/', maximumLevel: 18,
              credit: new Cesium.Credit('<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>', true),
            })
            osmLayer = viewer.imageryLayers.addImageryProvider(provider)
            setImagerySource('OpenStreetMap map')
            removeOsmError = provider.errorEvent.addEventListener(() => {
              if (cancelled || viewer.isDestroyed()) return
              removeOsmError?.()
              removeOsmError = undefined
              viewer.imageryLayers.remove(osmLayer, true)
              osmLayer = undefined
              setImagerySource('Bundled overview')
              warn('Online map tiles are unavailable; showing the bundled overview.')
              viewer.scene.requestRender()
            })
            viewer.scene.requestRender()
          } catch { warn('Online map tiles are unavailable; showing the bundled overview.') }
        }

        if (!ionToken) {
          warn('Satellite imagery and World Terrain need a restricted Cesium ion token.')
          useOsmFallback()
        } else {
          Cesium.Ion.defaultAccessToken = ionToken
          try {
            const provider = await Cesium.IonImageryProvider.fromAssetId(Cesium.IonWorldImageryStyle.AERIAL, { accessToken: ionToken })
            if (cancelled || viewer.isDestroyed()) return
            ionLayer = viewer.imageryLayers.addImageryProvider(provider)
            setImagerySource('Cesium ion aerial imagery')
            removeIonError = provider.errorEvent.addEventListener(() => {
              if (cancelled || viewer.isDestroyed()) return
              removeIonError?.()
              removeIonError = undefined
              viewer.imageryLayers.remove(ionLayer, true)
              ionLayer = undefined
              warn('Satellite imagery failed; showing the OpenStreetMap fallback.')
              useOsmFallback()
            })
            viewer.scene.requestRender()
          } catch {
            if (!cancelled) { warn('Satellite imagery could not load. Check the token and asset access.'); useOsmFallback() }
          }

          if (!cancelled && !viewer.isDestroyed()) {
            try {
              const terrain = Cesium.Terrain.fromWorldTerrain({ requestVertexNormals: true })
              removeTerrainError = terrain.errorEvent.addEventListener(() => {
                if (cancelled || viewer.isDestroyed()) return
                viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider()
                viewer.scene.globe.enableLighting = false
                setTerrainSource('Ellipsoid surface')
                warn('World Terrain is unavailable; using a smooth ellipsoid surface.')
              })
              removeTerrainReady = terrain.readyEvent.addEventListener(provider => {
                if (cancelled || viewer.isDestroyed()) return
                setTerrainSource('Cesium World Terrain')
                const noon = new Date()
                noon.setUTCHours(6, 0, 0, 0) // Simulated local noon keeps the island readable at night.
                viewer.clock.currentTime = Cesium.JulianDate.fromDate(noon)
                viewer.clock.shouldAnimate = false
                viewer.scene.globe.enableLighting = true
                removeTerrainTileError = provider.errorEvent.addEventListener(() => {
                  if (cancelled || viewer.isDestroyed()) return
                  viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider()
                  viewer.scene.globe.enableLighting = false
                  setTerrainSource('Ellipsoid surface')
                  warn('World Terrain tiles are unavailable; using a smooth ellipsoid surface.')
                })
                viewer.scene.requestRender()
              })
              viewer.scene.setTerrain(terrain)
            } catch { warn('World Terrain could not start; using a smooth ellipsoid surface.') }
          }
        }
      } catch {
        if (!cancelled) { setStatus('error'); warn('The map could not start. Check WebGL support and Cesium assets, then retry.') }
      }
    }

    initialize()
    return () => {
      cancelled = true
      geographyAbort.abort()
      clearTimeout(renderIdleTimer)
      resizeObserver?.disconnect()
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      removeFirstRender?.()
      removeRenderError?.()
      removeCameraChanged?.()
      removeTileProgress?.()
      removeIonError?.()
      removeOsmError?.()
      removeTerrainReady?.()
      removeTerrainError?.()
      removeTerrainTileError?.()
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
      setSwitchingMode(true)
      const remove = viewer.scene.morphComplete.addEventListener(() => {
        remove()
        setMode(next)
        setSwitchingMode(false)
        frameIsland(viewer, Cesium)
      })
      if (next === '2D') viewer.scene.morphTo2D(0.6)
      else viewer.scene.morphTo3D(0.6)
    })
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === shellRef.current) await document.exitFullscreen()
      else await shellRef.current?.requestFullscreen()
      withViewer(viewer => viewer.resize())
    } catch { setWarnings(items => [...items, 'Fullscreen is unavailable in this browser.']) }
  }

  const isReady = status === 'ready'
  return <div className="explorer-viewer-shell" ref={shellRef}>
    <div className="explorer-viewer" ref={containerRef} aria-label="Interactive map of Saint Martin's Island and Chera Dwip" />
    {isReady && <>
      <div className="explorer-map-badge"><span>SAINT MARTIN / BANGLADESH</span><strong>Island Explorer</strong><small>{imagerySource} · {terrainSource}</small></div>
      <div className="explorer-controls" role="group" aria-label="Map controls">
        <button type="button" className="explorer-compass" onClick={resetNorth} disabled={mode === '2D'} aria-label="Reset compass to north" title="Reset compass to north"><span style={{ transform: `rotate(${-heading}deg)` }}>N ↑</span></button>
        <div className="explorer-control-row"><button type="button" onClick={() => zoom('in')} aria-label="Zoom in">+</button><button type="button" onClick={() => zoom('out')} aria-label="Zoom out">−</button></div>
        <div className="explorer-control-row"><button type="button" onClick={() => changeOrientation(-15, 0)} disabled={mode === '2D'} aria-label="Rotate left">↶</button><button type="button" onClick={() => changeOrientation(15, 0)} disabled={mode === '2D'} aria-label="Rotate right">↷</button></div>
        <div className="explorer-control-row"><button type="button" onClick={() => changeOrientation(0, -10)} disabled={mode === '2D'} aria-label="Tilt down">↓</button><button type="button" onClick={() => changeOrientation(0, 10)} disabled={mode === '2D'} aria-label="Tilt up">↑</button></div>
        <button type="button" onClick={() => withViewer((viewer, Cesium) => frameIsland(viewer, Cesium, 0.8))}>Reset island view</button>
        <div className="explorer-control-row"><button type="button" onClick={toggleMode} disabled={switchingMode}>{switchingMode ? 'Switching…' : mode === '3D' ? '2D map' : '3D view'}</button><button type="button" onClick={toggleFullscreen}>{fullscreen ? 'Exit full screen' : 'Full screen'}</button></div>
      </div>
      <details className="explorer-layer-panel">
        <summary>Geographic layers ({geographyLayers.filter(layer => layer.status === 'ready').length}/{geographyLayers.length || '…'})</summary>
        <div className="explorer-layer-list">
          <BuildingVisualization viewer={viewerRef.current} Cesium={cesiumRef.current} ionToken={ionToken} geographicSources={geographicSourcesRef.current} geographyRevision={geographyLayers.filter(layer => layer.status === 'ready').length} />
          {geographyMeta && <p>Extracted {geographyMeta.retrievedAt}. {geographyMeta.verification}.</p>}
          {geographyLayers.length === 0 && <p>Loading local map data…</p>}
          {geographyLayers.map(layer => <label key={layer.id} title={layer.error || ''}>
            <input type="checkbox" checked={layer.visible} disabled={layer.status !== 'ready'} onChange={() => toggleGeographyLayer(layer.id)} />
            <span className="explorer-layer-swatch" style={{ background: layer.color }} />
            <span>{layer.label} <small>{layer.status === 'ready' ? `(${layer.count})` : layer.status === 'error' ? '(unavailable)' : '(loading)'}</small></span>
          </label>)}
        </div>
      </details>
      <div className="explorer-data-credit">Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL</a>{geographyMeta ? ` · Extracted ${geographyMeta.retrievedAt}` : ''}</div>
    </>}
    {status === 'loading' && <div className="explorer-status" role="status">Preparing the island map…</div>}
    {status === 'error' && <div className="explorer-status explorer-status-error" role="alert">
      <p>{warnings.at(-1)}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Retry map</button>
    </div>}
    {isReady && warnings.length > 0 && <div className="explorer-notice" role="status">{warnings.join(' ')}</div>}
  </div>
}
