import { useEffect, useRef, useState } from 'react'
import { startArrivalFlight } from './arrivalFlight'
import 'cesium/Build/Cesium/Widgets/widgets.css'

const ionToken = import.meta.env.VITE_CESIUM_ION_TOKEN?.trim() || ''

export default function CesiumViewer() {
  const containerRef = useRef(null)
  const viewerRef = useRef(null)
  const flightRef = useRef(null)
  const [flying, setFlying] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState('loading')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    let removeRenderError
    let removeFirstRender
    let removeImageryError
    let removeHomeCommand
    const container = containerRef.current

    async function initialize() {
      setStatus('loading')
      setFlying(false)
      setNotice('')
      try {
        const Cesium = await import('cesium')
        const localImagery = await Cesium.TileMapServiceImageryProvider.fromUrl(
          Cesium.buildModuleUrl('Assets/Textures/NaturalEarthII'),
        )
        if (cancelled || !container || viewerRef.current) return

        const viewer = new Cesium.Viewer(container, {
          baseLayer: new Cesium.ImageryLayer(localImagery),
          baseLayerPicker: false,
          geocoder: false,
          animation: false,
          timeline: false,
          infoBox: false,
          selectionIndicator: false,
          navigationHelpButton: false,
          sceneModePicker: false,
          fullscreenButton: false,
          requestRenderMode: true,
          maximumRenderTimeChange: Infinity,
        })
        viewerRef.current = viewer
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(92.3226, 20.6275, 384_400_000),
        })
        removeRenderError = viewer.scene.renderError.addEventListener(() => {
          if (!cancelled) {
            flightRef.current?.dispose()
            setFlying(false)
            setStatus('error')
            setNotice('The 3D globe could not render on this device. Try a browser with WebGL enabled.')
          }
        })
        removeFirstRender = viewer.scene.postRender.addEventListener(() => {
          removeFirstRender?.()
          removeFirstRender = undefined
          if (!cancelled) {
            setStatus('ready')
            setFlying(true)
            flightRef.current = startArrivalFlight(viewer, Cesium, {
              reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
              onComplete: () => { if (!cancelled) setFlying(false) },
            })
          }
        })
        removeHomeCommand = viewer.homeButton.viewModel.command.beforeExecute.addEventListener(event => {
          event.cancel = true
          flightRef.current?.dispose()
          flightRef.current = startArrivalFlight(viewer, Cesium, {
            reducedMotion: true,
            onComplete: () => { if (!cancelled) setFlying(false) },
          })
        })
        viewer.scene.requestRender()

        if (!ionToken) {
          setNotice('Showing the bundled overview globe. Add a Cesium ion token to enable online imagery.')
          return
        }

        try {
          const provider = await Cesium.IonImageryProvider.fromAssetId(Cesium.IonWorldImageryStyle.AERIAL, {
            accessToken: ionToken,
          })
          if (cancelled || viewer.isDestroyed()) return
          const layer = viewer.imageryLayers.addImageryProvider(provider)
          removeImageryError = provider.errorEvent.addEventListener(() => {
            if (cancelled || viewer.isDestroyed()) return
            viewer.imageryLayers.remove(layer, true)
            setNotice('Cesium ion imagery could not load. Check the token and its asset access. Showing the bundled overview globe.')
            viewer.scene.requestRender()
          })
          viewer.scene.requestRender()
        } catch {
          if (!cancelled) setNotice('Cesium ion imagery could not load. Check the token and its asset access. Showing the bundled overview globe.')
        }
      } catch {
        if (!cancelled) {
          setStatus('error')
          setNotice('The 3D globe could not start. Check browser WebGL support and the Cesium asset path, then retry.')
        }
      }
    }

    initialize()
    return () => {
      cancelled = true
      flightRef.current?.dispose()
      flightRef.current = null
      removeHomeCommand?.()
      removeFirstRender?.()
      removeRenderError?.()
      removeImageryError?.()
      if (viewerRef.current) {
        if (!viewerRef.current.isDestroyed()) viewerRef.current.destroy()
        viewerRef.current = null
      }
    }
  }, [attempt])

  return <div className="explorer-viewer-shell">
    <div className="explorer-viewer" ref={containerRef} aria-label="Interactive 3D globe" />
    {status === 'loading' && <div className="explorer-status" role="status">Preparing the 3D globe…</div>}
    {status === 'error' && <div className="explorer-status explorer-status-error" role="alert">
      <p>{notice}</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Retry globe</button>
    </div>}
    {status === 'ready' && flying && <div className="explorer-arrival">
      <span role="status">Arriving at Saint Martin…</span>
      <button type="button" onClick={() => flightRef.current?.skip()}>Skip flight</button>
    </div>}
    {status === 'ready' && notice && <div className="explorer-notice" role="status">{notice}</div>}
  </div>
}
