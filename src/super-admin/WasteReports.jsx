import { useState } from 'react'
import { request } from '../shared/request'
import { ActionForm, Field, useData, Notice } from '../shared/panels/Workspace'
import { googleMapsDirections } from '../shared/map-location.js'
import { wasteStatuses, wasteTransitions } from '../shared/waste-status.js'

const timestamp = value => value ? new Date(value).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' }) : 'Not recorded'

function WastePhotos({ photos, label }) {
  if (!photos?.length) return <p>{label}: no photos recorded.</p>
  return <div><h4>{label}</h4><div className="waste-report-photos">{photos.map((photo, index) => <a href={photo.url} target="_blank" rel="noopener noreferrer" key={photo.cloudinaryPublicId || index}><img src={photo.url} alt={`${label} ${index + 1}`} loading="lazy" /></a>)}</div></div>
}

function CleanupControls({ report, refresh }) {
  const [photo, setPhoto] = useState(null)
  const transitions = wasteTransitions[report.status] || []
  const save = async input => {
    await request('admin-waste-map', { ...input, reportId: report._id, revision: report.revision || 0 })
    refresh()
  }
  return <div className="ws-group">
    {report.status === 'in_progress' && (report.cleanupPhotos?.length || 0) < 3 && <ActionForm label="Upload after-cleanup photo" submit={async () => {
      if (!photo) throw new Error('Choose a JPEG, PNG or WebP photo up to 3 MiB.')
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) || photo.size > 3 * 1024 * 1024) throw new Error('Choose a JPEG, PNG or WebP photo up to 3 MiB.')
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result).split(',')[1])
        reader.onerror = () => reject(new Error('The photo could not be read.'))
        reader.readAsDataURL(photo)
      })
      await save({ action: 'cleanup-photo', data })
    }}><Field label="After-cleanup photo (up to 3 photos)"><input type="file" accept="image/jpeg,image/png,image/webp" required onChange={event => setPhoto(event.target.files?.[0] || null)}/></Field></ActionForm>}
    {transitions.length > 0 && <ActionForm label="Save status and remarks" submit={values => save({ action: 'status', status: values.status, remarks: values.remarks })}>
      <Field label="Next status"><select name="status" required defaultValue=""><option value="" disabled>Choose status</option>{transitions.map(status => <option key={status} value={status} disabled={status === 'completed' && !report.cleanupPhotos?.length}>{wasteStatuses[status]}</option>)}</select></Field>
      <label className="ws-field ws-wide">Admin remarks<textarea name="remarks" rows="3" maxLength="1500" required /></label>
      {report.status === 'in_progress' && !report.cleanupPhotos?.length && <p>Upload an after-cleanup photo before confirming cleanup.</p>}
    </ActionForm>}
  </div>
}

export function AdminWasteReports({ owner, version }) {
  const [refresh, setRefresh] = useState(0)
  const [collectorId, setCollectorId] = useState('')
  const [message, setMessage] = useState('')
  const result = useData('admin-waste-map', `${version}-${refresh}`)
  const collectors = useData(owner ? 'admin-waste-map?view=collectors' : null, `${version}-${refresh}`)
  return <section className="ws-card"><h2>PlasticLoop waste reports</h2>
    <p>Collectors report cleanup progress directly to the admin. Record their updates, upload after-cleanup photos and confirm completed work here. All times use Bangladesh time.</p>
    {!result.data ? <Notice error={result.error} retry={() => setRefresh(value => value + 1)}/> :
      result.data.reports.length ? result.data.reports.map(report => {
        const pair = report.geometry?.coordinates
        const url = report.googleMapsUrl || (pair ? googleMapsDirections({ latitude: pair[1], longitude: pair[0] }) : null)
        return <article key={report._id} className="ws-card"><h3>{report.category} · {wasteStatuses[report.status] || report.status}</h3>
          <p>Reported {report.createdAt ? new Date(report.createdAt).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' }) + ' (Bangladesh time)' : 'time unavailable'}</p>
          <p>Reporter: {report.reporterName || 'Not recorded'} · Contact: {report.reporterContact === report.reporterEmail && report.reporterEmail
            ? <a href={`mailto:${report.reporterEmail}`}>{report.reporterEmail}</a> : report.reporterContact || 'Not recorded'}{report.reporterEmail && report.reporterContact !== report.reporterEmail && <> · <a href={`mailto:${report.reporterEmail}`}>{report.reporterEmail}</a></>}</p>
          {report.description && <p>Description: {report.description}</p>}
          <WastePhotos photos={report.photos} label="Reported waste"/>
          <WastePhotos photos={report.cleanupPhotos} label="After cleanup"/>
          {report.remarks && <p>Latest admin remarks: {report.remarks}</p>}
          {report.cleanedAt && <p>Cleanup confirmed: {timestamp(report.cleanedAt)}</p>}
          <details><summary>Status history</summary>
            {report.statusHistory?.length ? <ol>{report.statusHistory.map((entry, index) => <li key={index}><strong>{wasteStatuses[entry.status] || entry.status}</strong> · {timestamp(entry.at)}{entry.remarks && <p>{entry.remarks}</p>}</li>)}</ol> : <p>No status history recorded for this legacy report. Submitted: {timestamp(report.createdAt)}.</p>}
          </details>
          <p>{report.locationSource || 'Legacy report'}{report.accuracyMetres != null && ` · ±${Math.round(report.accuracyMetres)} m`}</p>
          {url && <a href={url} target="_blank" rel="noopener noreferrer">Open precise location in Google Maps</a>}
          {pair && <p>Coordinates: {pair[1]}, {pair[0]}</p>}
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
          {owner && <CleanupControls key={`${report._id}-${report.revision || 0}`} report={report} refresh={() => setRefresh(value => value + 1)}/>}
          {owner && ['pending', 'approved', 'in_progress', 'completed'].includes(report.status) && report.publicMapConsent && report.geometry && report.review?.status !== 'approved' && <button type="button" onClick={async () => {
            try { await request('admin-waste-map', { action: 'approve', reportId: report._id })
              setMessage('Report approved for generalized public grouping.'); setRefresh(value => value + 1)
            } catch (error) { setMessage(error.message) }
          }}>Approve for public area map</button>}
        </article>
      }) : <p>No waste reports yet.</p>}
    {message && <p role="status">{message}</p>}
  </section>
}
