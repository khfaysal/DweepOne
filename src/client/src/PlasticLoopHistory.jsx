import { useEffect, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { historySlideInterval, historyPhotoDate } from '../../shared/island-history.js'
import './island-history.css'

export function PlasticLoopHistory() {
  const [result, setResult] = useState({ status: 'loading', entries: [] })
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [hidden, setHidden] = useState(false)
  const [failedImage, setFailedImage] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => setReducedMotion(motion.matches)
    const updateVisibility = () => setHidden(document.hidden)
    updateMotion(); updateVisibility()
    motion.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    return () => { motion.removeEventListener('change', updateMotion); document.removeEventListener('visibilitychange', updateVisibility) }
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    let loading = false
    async function load() {
      if (loading) return
      loading = true
      try {
        const response = await fetch('/api/plasticloop-history', { signal: controller.signal })
        if (!response.ok) throw new Error('The photo archive is temporarily unavailable.')
        const data = await response.json()
        if (!Array.isArray(data.entries)) throw new Error('The photo archive is temporarily unavailable.')
        if (controller.signal.aborted) return
        setResult({ status: 'ready', entries: data.entries })
        setActive(index => Math.min(index, Math.max(0, data.entries.length - 1)))
      } catch (error) {
        if (!controller.signal.aborted) setResult({ status: 'error', message: error.message, entries: [] })
      } finally { loading = false }
    }
    load()
    const timer = window.setInterval(() => { if (!document.hidden) load() }, 60000)
    window.addEventListener('focus', load)
    return () => { controller.abort(); window.clearInterval(timer); window.removeEventListener('focus', load) }
  }, [retry])
  const { entries } = result
  const rotating = !paused && !interacting && !hovered && !reducedMotion && !hidden && entries.length > 1
  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(() => setActive(index => (index + 1) % entries.length), historySlideInterval)
    return () => window.clearInterval(timer)
  }, [rotating, entries.length, active])
  const selected = entries[active]
  const move = step => { setPaused(true); setActive(index => (index + step + entries.length) % entries.length) }
  return <section className="island-history" id="island-history" aria-labelledby="island-history-title">
    <header className="island-history-heading"><div><p className="dash-kicker">ONE ISLAND. GENERATIONS OF STORIES.</p><h2 id="island-history-title">Saint Martin<br/><em>Through the Years</em></h2></div><p>From the 1990s to today, discover our changing island through photographs of its shores, people and everyday life.</p></header>
    <div className="island-history-carousel" role="region" aria-roledescription="carousel" aria-label="Saint Martin photo archive"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setInteracting(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false) }}>
      {result.status === 'loading' && <div className="island-history-empty" role="status">Loading the island archive…</div>}
      {result.status === 'error' && <div className="island-history-empty" role="alert"><p>{result.message}</p><button type="button" onClick={() => setRetry(n => n + 1)}>Try again</button></div>}
      {result.status === 'ready' && !entries.length && <div className="island-history-empty"><Icon name="island" size={48}/><h3>A window into the island’s past</h3><p>Our photo archive is taking shape. Published photographs will appear here, one chapter at a time.</p></div>}
      {selected && <>
        <figure className="island-history-slide" aria-roledescription="slide" aria-label={`${active + 1} of ${entries.length}`}>
          <div className="island-history-photo">{failedImage === selected.url ? <p role="status">This photograph couldn’t load. Please try another image.</p> : <img key={selected.url} data-transition={['zoom', 'glide', 'rise'][active % 3]} src={selected.url} alt={selected.description} decoding="async" onError={() => setFailedImage(selected.url)}/>}
            {selected.year && <span className="island-history-year">{selected.year}</span>}</div>
          <figcaption><div>{selected.year && <p className="island-history-date">{`Photographed in ${historyPhotoDate(selected)}`}</p>}<h3>{selected.title}</h3>{selected.description !== selected.title && <p>{selected.description}</p>}</div>{selected.source && <small>Photo source<span>{selected.source}</span></small>}</figcaption>
        </figure>
        <div className="island-history-controls"><span>{String(active + 1).padStart(2, '0')} / {String(entries.length).padStart(2, '0')}</span><div>
          <button type="button" aria-label="Previous historical photograph" onClick={() => move(-1)} disabled={entries.length < 2}>←</button>
          {!reducedMotion && entries.length > 1 && <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? 'Play slideshow' : 'Pause slideshow'}</button>}
          <button type="button" aria-label="Next historical photograph" onClick={() => move(1)} disabled={entries.length < 2}>→</button>
        </div></div>
      </>}
    </div>
  </section>
}
