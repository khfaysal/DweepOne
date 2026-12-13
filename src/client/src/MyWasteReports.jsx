import { useEffect, useState } from 'react'
import { request } from '../../shared/request'
import { currentLocationLink, parseGoogleMapsLink } from '../../shared/waste-location.js'
import { wasteStatuses } from '../../shared/waste-status.js'

const dateTime = new Intl.DateTimeFormat('en-BD', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dhaka',
})

function ReportTime({ value }) {
  const date = value ? new Date(value) : null
  return date && Number.isFinite(date.getTime())
    ? <time dateTime={date.toISOString()}>{dateTime.format(date)}</time>
    : 'Time unavailable'
}

function ReportPhotos({ photos, label }) {
  return <section>
    <h4>{label}</h4>
    {photos?.length ? <div className="my-waste-photos">
      {photos.map(({ url }, index) => <a key={index} href={url} target="_blank" rel="noopener noreferrer">
        <img src={url} alt={`${label} ${index + 1}`} loading="lazy" />
      </a>)}
    </div> : <p>No photos attached.</p>}
  </section>
}

function WasteReport({ report }) {
  const history = report.statusHistory || []
  const [longitude, latitude] = report.geometry?.coordinates || []
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude)
  const location = parseGoogleMapsLink(report.googleMapsUrl)?.url || (hasCoordinates && currentLocationLink(latitude, longitude))
  const status = wasteStatuses[report.status] || 'Status unavailable'
  return <article className="my-waste-report">
    <header><h3>{report.category || 'Waste report'}</h3><strong>{status}</strong></header>
    <p>Submitted <ReportTime value={report.createdAt} /></p>
    <p className="my-waste-reference">Reference {report._id}</p>
    {report.description && <p className="my-waste-note">{report.description}</p>}
    {location && <p><a href={location} target="_blank" rel="noopener noreferrer">View reported location in Google Maps</a></p>}
    {hasCoordinates && <p>{latitude}, {longitude}{Number.isFinite(report.accuracyMetres) && ` (±${Math.round(report.accuracyMetres)} m)`}</p>}
    {report.cleanedAt && <p>Cleanup confirmed <ReportTime value={report.cleanedAt} /></p>}
    <ReportPhotos photos={report.photos} label="Original waste photos" />
    <ReportPhotos photos={report.cleanupPhotos} label="After-cleanup photos" />
    <h4>Status timeline</h4>
    <ol>
      {history[0]?.status !== 'pending' && report.createdAt && <li>Submitted · <ReportTime value={report.createdAt} /></li>}
      {history.map((entry, index) => <li key={index}>
        <strong>{wasteStatuses[entry.status] || 'Status updated'}</strong> · <ReportTime value={entry.at} />
        {entry.remarks && <p className="my-waste-note">Admin remarks: {entry.remarks}</p>}
      </li>)}
      {history.at(-1)?.status !== report.status && (report.status !== 'pending' || !report.createdAt) && <li>
        {status} · <ReportTime value={report.statusChangedAt} />
      </li>}
    </ol>
    {report.remarks && !history.some(entry => entry.remarks === report.remarks) && <p className="my-waste-note">Admin remarks: {report.remarks}</p>}
  </article>
}

function ReportPage({ cursor, newer, older }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    let loading = false
    async function refresh() {
      if (document.hidden || loading) return
      loading = true
      try {
        const result = await request('waste-reports' + (cursor ? `?before=${encodeURIComponent(cursor)}` : ''))
        if (active) { setData(result); setError('') }
      } catch (err) {
        if (active) { setData(null); setError(err.message) }
      } finally { loading = false }
    }
    refresh()
    const timer = window.setInterval(refresh, 15000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [cursor, attempt])

  return <>
    {error ? <><p role="alert">Couldn’t load your waste reports. {error}</p>
      <button type="button" onClick={() => { setError(''); setAttempt(value => value + 1) }}>Try again</button></>
      : !data && <p role="status">Loading your waste reports…</p>}
    {data?.reports.length === 0 && <p>{cursor ? 'No more reports.' : 'You haven’t submitted any waste reports yet.'}</p>}
    {data?.reports.map(report => <WasteReport key={report._id} report={report} />)}
    {(cursor || data?.next) && <div className="my-waste-page-buttons">
      {cursor && <button type="button" onClick={newer}>Newer reports</button>}
      {data?.next && <button type="button" onClick={() => older(data.next)}>Older reports</button>}
    </div>}
  </>
}

export default function MyWasteReports() {
  const [pages, setPages] = useState([null])
  const cursor = pages.at(-1)
  return <section className="my-waste-reports" aria-labelledby="my-waste-reports-title">
    <h2 id="my-waste-reports-title">My Waste Reports</h2>
    <p>Times are shown in Bangladesh time.</p>
    <ReportPage key={cursor || 'latest'} cursor={cursor}
      newer={() => setPages(pages.slice(0, -1))} older={next => setPages([...pages, next])} />
  </section>
}
