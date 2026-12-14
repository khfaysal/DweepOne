import { useEffect, useState } from 'react'
import { Mark } from '../../../shared/Brand'
import { request } from '../../../shared/request'
import { WatchThroughYourEyes } from '../WatchThroughYourEyes'
import './explorer.css'

export default function BusinessDetails({ placeId }) {
  const [result, setResult] = useState({ status: 'loading' })
  useEffect(() => {
    let active = true
    setResult({ status: 'loading' })
    request('places?id=' + encodeURIComponent(placeId)).then(data => {
      if (active) setResult({ status: 'ready', ...data })
    }).catch(error => {
      if (active) setResult({ status: 'error', message: error.message })
    })
    return () => { active = false }
  }, [placeId])
  return <main className="island-explorer island-business-detail">
    <header className="island-explorer-header"><Mark /><div><span>ISLAND EXPLORER</span><h1>Business details</h1></div><a className="island-explorer-back" href="#/island-explorer">Back to map</a></header>
    {result.status === 'loading' && <p role="status">Loading approved business details…</p>}
    {result.status === 'error' && <p role="alert">{result.message}</p>}
    {result.status === 'ready' && result.business && <article className="island-business-card">
      <span className="explorer-verification verified">Reviewed map location · approved business</span>
      <h2>{result.business.name}</h2>
      <p>{result.business.description}</p>
      {result.business.category === 'hotel' && <WatchThroughYourEyes />}
      <dl><dt>Business category</dt><dd>{result.business.category}</dd><dt>Listed area</dt><dd>{result.business.location}</dd><dt>Map position</dt><dd>{result.location.positionNote}</dd><dt>Source</dt><dd><a href={result.location.source.url} target="_blank" rel="noreferrer">{result.location.source.label}</a> · reviewed {result.location.verification.reviewedAt}</dd></dl>
      <p>Online customer reservations are not available yet. Confirm availability and terms directly with an approved provider before making plans.</p>
    </article>}
  </main>
}
