import { useEffect, useState } from 'react'
import { WasteReportForm } from './WasteReportForm'

export function PlasticLoopHistory() {
  const [result, setResult] = useState({ status: 'loading', entries: [] })
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setResult({ status: 'loading', entries: [] })
    fetch('/api/plasticloop-history', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('History images are unavailable right now.')
      const data = await response.json()
      if (!Array.isArray(data.entries)) throw new Error('History images are unavailable right now.')
      setResult({ status: 'ready', entries: data.entries.slice(0, 3) })
      setActive(0)
    }).catch(error => { if (!controller.signal.aborted) setResult({ status: 'error', message: error.message, entries: [] }) })
    return () => controller.abort()
  }, [retry])
  useEffect(() => {
    if (paused || result.entries.length < 2) return
    const timer = window.setInterval(() => setActive(index => (index + 1) % result.entries.length), 6000)
    return () => window.clearInterval(timer)
  }, [paused, result.entries.length])
  const { entries } = result
  const move = step => setActive(index => (index + step + entries.length) % entries.length)
  return <section className="home-process plasticloop-home" id="how-it-works" aria-labelledby="plasticloop-title">
    <div className="home-section-heading"><div><p className="dash-kicker">PLASTICLOOP · ISLAND MEMORY</p><h2 id="plasticloop-title">An island worth <em>preserving.</em></h2></div><p>Saint Martin's coast and communities carry a changing story. Look closely at past views, care for today's island, and keep sources visible.</p></div>
    <div className="plasticloop-history"><div className="plasticloop-intro"><p className="dash-kicker">ARCHIVE</p><h3>Saint Martin Through the Years</h3><p>Explore published historical views in their recorded order. Dates and sources describe each image as supplied by its publisher.</p><p className="plasticloop-caution">Imagery is for visual comparison and does not establish plastic-related causation.</p></div>
      <div className="plasticloop-carousel" aria-label="Historical island images">
        {result.status === 'loading' && <p role="status">Loading historical images…</p>}
        {result.status === 'error' && <p role="alert">{result.message} <button type="button" onClick={() => setRetry(n => n + 1)}>Retry</button></p>}
        {result.status === 'ready' && !entries.length && <p role="status">No historical images have been published yet.</p>}
        {!!entries.length && <><div className="plasticloop-window"><div className="plasticloop-track" style={{ transform: `translateY(-${active * 100}%)` }}>{entries.map(entry => <article className="plasticloop-slide" key={entry._id}><img src={entry.url} alt={entry.description} loading="lazy"/><div className="plasticloop-caption"><span>{entry.year} · Acquired {entry.acquisitionDate}</span><h4>{entry.title}</h4><p>{entry.description}</p><small>Source: {entry.source}</small></div></article>)}</div></div>
          <div className="plasticloop-controls"><div className="plasticloop-years" aria-label="Select image year">{entries.map((entry, index) => <button type="button" key={entry._id} aria-current={active === index ? 'true' : undefined} onClick={() => setActive(index)}>{entry.year}</button>)}</div><div><button type="button" aria-label="Previous historical image" onClick={() => move(-1)} disabled={entries.length < 2}>↑</button><button type="button" aria-label="Next historical image" onClick={() => move(1)} disabled={entries.length < 2}>↓</button><button type="button" onClick={() => setPaused(value => !value)}>{paused ? 'Play' : 'Pause'}</button></div></div></>}
      </div></div>
    <WasteReportForm />
  </section>
}
