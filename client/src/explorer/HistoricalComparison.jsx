import { useEffect, useState } from 'react'
import { loadHistoricalComparison } from './historicalData.js'

export default function HistoricalComparison() {
  const [data, setData] = useState({ status: 'loading', snapshots: [] })
  const [left, setLeft] = useState(0)
  const [right, setRight] = useState(2)
  useEffect(() => {
    const abort = new AbortController()
    loadHistoricalComparison({ baseUrl: import.meta.env.BASE_URL, signal: abort.signal })
      .then(result => { if (!abort.signal.aborted) setData(result) })
      .catch(() => { if (!abort.signal.aborted) setData({ status: 'error', snapshots: [] }) })
    return () => abort.abort()
  }, [])
  const selected = [data.snapshots[left], data.snapshots[right]]
  return <details className="explorer-environment-panel">
    <summary>Historical island imagery</summary>
    {data.status === 'loading' && <p role="status">Checking reviewed imagery…</p>}
    {data.status === 'error' && <p role="alert">Historical imagery metadata is unavailable.</p>}
    {data.status === 'pending' && <p role="status">Historical comparison pending: {data.reason} No change or land-loss claim is available.</p>}
    {data.status === 'ready' && <>
      <p>These two images use the same reviewed area, coordinate system and pixel dimensions. Tides, cloud, season and source differences can change their appearance; visible differences are not confirmed land loss.</p>
      <div className="explorer-history-selectors">{[['Earlier image', left, setLeft], ['Later image', right, setRight]].map(([label, value, setter]) =>
        <label key={label}>{label}<select value={value} onChange={event => setter(Number(event.target.value))}>{data.snapshots.map((item, index) => <option key={item.id} value={index}>{item.acquiredAt} · {item.source.name}</option>)}</select></label>)}</div>
      <div className="explorer-history-pair">{selected.map((item, index) => <figure key={`${index}-${item.id}`}>
        <img src={`${import.meta.env.BASE_URL}${item.image}`} alt={`Reviewed island image acquired ${item.acquiredAt}`} loading="lazy" />
        <figcaption><strong>{item.acquiredAt}</strong> · <a href={item.source.url} target="_blank" rel="noreferrer">{item.source.name}</a> · {item.resolutionMetres} m resolution · {item.license}<br />Limitations: {item.limitations}</figcaption>
      </figure>)}</div>
    </>}
  </details>
}
