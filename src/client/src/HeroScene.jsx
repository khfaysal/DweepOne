import { useEffect, useRef, useState } from 'react'
import videoAsset from './hero-video.json'
import './hero-scene.css'

export default function HeroScene({ image, onLoad }) {
  const video = useRef(null)
  const scene = useRef(null)
  const [allowed, setAllowed] = useState(false)
  const [visible, setVisible] = useState(true)
  const [paused, setPaused] = useState(false)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [source, setSource] = useState('')
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const smallScreen = window.matchMedia('(max-width: 720px)')
    const connection = navigator.connection
    const update = () => {
      setAllowed(!reducedMotion.matches && !connection?.saveData && !['slow-2g', '2g'].includes(connection?.effectiveType))
      setSource(smallScreen.matches ? videoAsset.mobile : videoAsset.desktop)
    }
    update()
    reducedMotion.addEventListener('change', update)
    smallScreen.addEventListener('change', update)
    connection?.addEventListener('change', update)
    let inView = true
    const updateVisibility = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; updateVisibility() })
    observer.observe(scene.current)
    document.addEventListener('visibilitychange', updateVisibility)
    updateVisibility()
    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', update)
      smallScreen.removeEventListener('change', update)
      connection?.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])
  useEffect(() => {
    let active = true
    const element = video.current
    if (!element) return
    if (!visible || paused || !allowed) element.pause()
    else element.play().catch(() => { if (active) setPaused(true) })
    return () => { active = false }
  }, [visible, paused, allowed, source])
  useEffect(() => { setReady(false) }, [source, allowed])
  return <>
    <div className="hero-scene-observer" ref={scene} aria-hidden="true"/>
    <img className="scene-photo" {...image} alt="Saint Martin island beach with boats and palms at sunset" fetchPriority="high" onLoad={onLoad}/>
    {allowed && !failed && source && <video ref={video} className={`hero-scene-video ${ready ? 'is-playing' : ''}`} src={source}
      poster={image.src} muted loop playsInline preload="metadata" aria-hidden="true" disablePictureInPicture
      onPlaying={() => setReady(true)} onError={() => { setFailed(true); setReady(false) }}/>}
    <div className="scene-grade"/>
    <img className={`scene-foreground ${allowed && ready && !failed ? 'hero-foreground-hidden' : ''}`} {...image} alt="" aria-hidden="true"/>
    <div className="scene-vignette"/><div className="grain"/>
    {allowed && !failed && <button type="button" className="hero-motion-toggle" onClick={() => setPaused(value => !value)} aria-pressed={paused} aria-label={paused ? 'Play beach animation' : 'Pause beach animation'}>{paused ? '▷ Play scene' : 'Ⅱ Pause scene'}</button>}
  </>
}
