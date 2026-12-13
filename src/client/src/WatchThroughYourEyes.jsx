import { useEffect, useId, useRef, useState } from 'react'
import { hotelDemoTour } from './hotel-demo-tour.js'
import './watch-through-your-eyes.css'

const title = 'Watch Through Your Eyes'
function directionLabel(link, scene) {
  return `${link.direction === 'back' ? 'Back to' : 'Continue to'} ${scene.label}`
}

function createDirectionButton(container, { link, destination }) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = link.direction === 'back' ? '←' : '→'
  button.setAttribute('aria-label', directionLabel(link, destination))
  button.title = directionLabel(link, destination)
  container.appendChild(button)
}

function Panorama({ tour }) {
  const stage = useRef(null)
  const canvas = useRef(null)
  const viewer = useRef(null)
  const [start, setStart] = useState({ id: tour.firstScene })
  const [sceneId, setSceneId] = useState(tour.firstScene)
  const [status, setStatus] = useState('loading')
  const [hasLoaded, setHasLoaded] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const scene = tour.scenes.find(item => item.id === sceneId)

  useEffect(() => {
    let active = true
    let observer
    const element = canvas.current
    async function load() {
      try {
        await Promise.all([import('pannellum'), import('pannellum/build/pannellum.css')])
        if (!active) return
        const scenes = Object.fromEntries(tour.scenes.map(item => [item.id, {
          panorama: item.panorama, yaw: item.yaw ?? 0, pitch: item.pitch ?? 0,
          hotSpots: item.links.map(link => ({
            type: 'scene', sceneId: link.to, yaw: link.yaw, pitch: link.pitch,
            cssClass: 'watch-panorama-hotspot', createTooltipFunc: createDirectionButton,
            createTooltipArgs: { link, destination: tour.scenes.find(target => target.id === link.to) },
          })),
        }]))
        const instance = window.pannellum.viewer(element, {
          default: {
            firstScene: start.id, type: 'equirectangular', autoLoad: true, escapeHTML: true,
            draggable: true, mouseZoom: 'ctrl', showControls: false,
            sceneFadeDuration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450,
          },
          scenes,
        })
        viewer.current = instance
        instance.on('scenechange', id => {
          if (active) { setSceneId(id); setStatus('loading') }
        })
        instance.on('load', () => {
          if (active) { setHasLoaded(true); setStatus('ready') }
        })
        instance.on('error', () => { if (active) setStatus('error') })
        observer = new ResizeObserver(() => instance.resize())
        observer.observe(element)
      } catch {
        if (active) setStatus('error')
      }
    }
    load()
    return () => {
      active = false
      observer?.disconnect()
      viewer.current?.destroy()
      viewer.current = null
    }
  }, [start, tour])

  useEffect(() => {
    const element = stage.current
    const update = () => setFullscreen(document.fullscreenElement === element)
    document.addEventListener('fullscreenchange', update)
    return () => {
      document.removeEventListener('fullscreenchange', update)
      if (document.fullscreenElement === element) document.exitFullscreen().catch(() => {})
    }
  }, [])

  async function toggleFullscreen() {
    if (expanded) { setExpanded(false); return }
    if (fullscreen) { await document.exitFullscreen(); return }
    try {
      if (!stage.current.requestFullscreen) { setExpanded(true); return }
      await stage.current.requestFullscreen()
    } catch {
      setExpanded(true)
    }
  }

  function zoom(delta) {
    const instance = viewer.current
    if (instance?.isLoaded()) instance.setHfov(instance.getHfov() + delta, false)
  }

  function restart(id) {
    setSceneId(id)
    setHasLoaded(false)
    setStatus('loading')
    setStart({ id })
  }

  function goTo(id) {
    if (status === 'error') { restart(id); return }
    if (id === sceneId || !viewer.current?.isLoaded()) return
    setSceneId(id)
    setStatus('loading')
    viewer.current.loadScene(id)
  }

  return <div ref={stage} className={`watch-panorama-stage${expanded ? ' is-expanded' : ''}`}>
    <div className="watch-panorama-viewport">
      <div ref={canvas} className="watch-panorama-canvas" role="region" aria-label={`Interactive panorama: ${scene.label}`} inert={status !== 'ready'} />
      <span className="watch-panorama-label">{tour.label} · {scene.label}</span>
      {status === 'loading' && <p className={hasLoaded ? 'watch-panorama-progress' : 'watch-panorama-message'} role="status">Loading {scene.label}…</p>}
      {status === 'error' && <div className="watch-panorama-message" role="alert">
        <p>The interactive panorama could not load on this device.</p>
        <button type="button" onClick={() => restart(sceneId)}>Try again</button>
        <a href={scene.panorama} target="_blank" rel="noreferrer">Open the scene image</a>
      </div>}
    </div>
    <div className="watch-panorama-footer">
      <div className="watch-panorama-controls" role="group" aria-label="Panorama controls">
        <select aria-label="Tour scene" value={sceneId} disabled={status === 'loading'} onChange={event => goTo(event.target.value)}>
          {tour.scenes.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
        <div className="watch-panorama-tools">
          <button type="button" aria-label="Zoom in" disabled={status !== 'ready'} onClick={() => zoom(-12)}>+</button>
          <button type="button" aria-label="Zoom out" disabled={status !== 'ready'} onClick={() => zoom(12)}>−</button>
          <button type="button" onClick={toggleFullscreen}>{fullscreen || expanded ? 'Exit fullscreen' : 'Fullscreen'}</button>
        </div>
      </div>
      {scene.credit && <p className="watch-panorama-credit">
        <a href={scene.credit.source} target="_blank" rel="noreferrer">{scene.credit.name}</a>
        {tour.attribution && <> · {tour.attribution.author} · <a href={tour.attribution.url} target="_blank" rel="noreferrer">{tour.attribution.license}</a></>}
      </p>}
    </div>
  </div>
}

export function WatchThroughYourEyes({ tour = hotelDemoTour }) {
  const dialog = useRef(null)
  const heading = useId()
  const description = useId()
  const [open, setOpen] = useState(false)

  return <div className="watch-panorama-entry">
    <button type="button" aria-haspopup="dialog" onClick={() => { dialog.current.showModal(); setOpen(true) }}>{title}</button>
    <dialog ref={dialog} className="watch-panorama-dialog" aria-labelledby={heading} aria-describedby={description} onClose={() => setOpen(false)}>
      <div className="watch-panorama-header">
        <h2 id={heading}>{title}</h2>
        <form method="dialog"><button type="submit" autoFocus>Close</button></form>
      </div>
      <p id={description}>{tour.description}</p>
      {open && <Panorama tour={tour} />}
      <p>Drag or use the arrow keys to look around. Follow the arrows in the scene or choose a scene from the menu.</p>
    </dialog>
  </div>
}
