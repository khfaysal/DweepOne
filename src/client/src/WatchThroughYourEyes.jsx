import { useEffect, useId, useRef, useState } from 'react'
import demoPanorama from './assets/panorama-demo.jpg'
import './watch-through-your-eyes.css'

const title = 'Watch Through Your Eyes'
const source = 'https://pannellum.org/documentation/examples/title-author/'
const license = 'https://creativecommons.org/licenses/by-sa/3.0/'

function Panorama() {
  const stage = useRef(null)
  const canvas = useRef(null)
  const viewer = useRef(null)
  const [attempt, retry] = useState(0)
  const [status, setStatus] = useState('loading')
  const [fullscreen, setFullscreen] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    let active = true
    let observer
    const element = canvas.current
    async function load() {
      try {
        await Promise.all([import('pannellum'), import('pannellum/build/pannellum.css')])
        if (!active) return
        const instance = window.pannellum.viewer(element, {
          type: 'equirectangular', panorama: demoPanorama, autoLoad: true,
          draggable: true, mouseZoom: 'ctrl', showControls: false,
        })
        viewer.current = instance
        instance.on('load', () => { if (active) setStatus('ready') })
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
  }, [attempt])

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

  return <div ref={stage} className={`watch-panorama-stage${expanded ? ' is-expanded' : ''}`}>
    <div ref={canvas} className="watch-panorama-canvas" role="region" aria-label="Interactive demo panorama" />
    {status === 'loading' && <p className="watch-panorama-message" role="status">Loading the 360° demo…</p>}
    {status === 'error' && <div className="watch-panorama-message" role="alert">
      <p>The interactive panorama could not load on this device.</p>
      <button type="button" onClick={() => { setStatus('loading'); retry(value => value + 1) }}>Try again</button>
      <a href={demoPanorama} target="_blank" rel="noreferrer">Open the demo image</a>
    </div>}
    {status === 'ready' && <>
      <span className="watch-panorama-label">Demo panorama</span>
      <div className="watch-panorama-controls" role="group" aria-label="Panorama controls">
        <button type="button" aria-label="Zoom in" onClick={() => zoom(-12)}>+</button>
        <button type="button" aria-label="Zoom out" onClick={() => zoom(12)}>−</button>
        <button type="button" onClick={toggleFullscreen}>{fullscreen || expanded ? 'Exit fullscreen' : 'Fullscreen'}</button>
      </div>
    </>}
  </div>
}

export function WatchThroughYourEyes() {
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
      <p id={description}>Sample 360° photo of the ALMA Correlator Facility in Chile, used for every hotel demo.</p>
      {open && <Panorama />}
      <p>Drag or use the arrow keys to look around. Pinch or use the zoom buttons to zoom.</p>
      <p className="watch-panorama-credit"><a href={source} target="_blank" rel="noreferrer">Photo by Matthew Petroff</a> · <a href={license} target="_blank" rel="noreferrer">CC BY-SA 3.0</a></p>
    </dialog>
  </div>
}
