import { useState } from 'react'
import { request } from '../shared/request'
import { useData, Notice } from '../shared/panels/Workspace'
import { googleMapsDirections } from '../shared/map-location.js'

export function AdminWasteReports({ owner, version }) {
  const [refresh, setRefresh] = useState(0)
  const [collectorId, setCollectorId] = useState('')
  const [message, setMessage] = useState('')
  const result = useData('admin-waste-map', `${version}-${refresh}`)
  const collectors = useData(owner ? 'admin-waste-map?view=collectors' : null, `${version}-${refresh}`)
  return <section className="ws-card"><h2>Waste report locations</h2>
    {!result.data ? <Notice error={result.error} retry={() => setRefresh(value => value + 1)}/> :
      result.data.reports.length ? result.data.reports.map(report => {
        const pair = report.geometry?.coordinates
        const url = report.googleMapsUrl || (pair ? googleMapsDirections({ latitude: pair[1], longitude: pair[0] }) : null)
        return <article key={report._id} className="ws-card"><h3>{report.category} · {report.status}</h3>
          <p>Reported {report.createdAt ? new Date(report.createdAt).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' }) + ' (Bangladesh time)' : 'time unavailable'}</p>
          <p>Reporter: {report.reporterName || 'Not recorded'} · Contact: {report.reporterContact === report.reporterEmail && report.reporterEmail
            ? <a href={`mailto:${report.reporterEmail}`}>{report.reporterEmail}</a> : report.reporterContact || 'Not recorded'}{report.reporterEmail && report.reporterContact !== report.reporterEmail && <> · <a href={`mailto:${report.reporterEmail}`}>{report.reporterEmail}</a></>}</p>
          {report.description && <p>Description: {report.description}</p>}
          {report.photos?.length > 0 && <div className="waste-report-photos">{report.photos.map((photo, index) => <a href={photo.url} target="_blank" rel="noopener noreferrer" key={photo.cloudinaryPublicId}><img src={photo.url} alt={`Waste report photo ${index + 1}`} loading="lazy" /></a>)}</div>}
          <p>{report.locationSource || 'Legacy report'}{report.accuracyMetres != null && ` · ±${Math.round(report.accuracyMetres)} m`}</p>
          {url && <a href={url} target="_blank" rel="noopener noreferrer">Open precise location in Google Maps</a>}
          {owner && <form onSubmit={async event => { event.preventDefault(); try {
            await request('admin-waste-map', { action: 'assign', reportId: report._id, collectorId: collectorId.trim() })
            setMessage('Collector assigned.'); setRefresh(value => value + 1)
          } catch (error) { setMessage(error.message) } }}>
            <label>Assigned collector <select value={collectorId} onChange={event => setCollectorId(event.target.value)} required>
              <option value="">Choose collector</option>{collectors.data?.collectors.map(person =>
                <option value={person.id} key={person.id}>{person.name}</option>)}
            </select></label>
            <button type="submit">Assign collector</button>
          </form>}
          {owner && report.status === 'pending' && report.geometry && <button type="button" onClick={async () => {
            try { await request('admin-waste-map', { action: 'approve', reportId: report._id })
              setMessage('Report approved for generalized public grouping.'); setRefresh(value => value + 1)
            } catch (error) { setMessage(error.message) }
          }}>Approve for public area map</button>}
        </article>
      }) : <p>No waste reports yet.</p>}
    {message && <p role="status">{message}</p>}
  </section>
}
