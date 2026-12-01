import { useState } from 'react'
import { request } from '../shared/request'
import { ActionForm, Field, Notice, Status, useData } from '../shared/panels/Workspace'
import { PlaceInputs, placePayload } from '../shared/panels/PlaceForm'

const actions = {
  imported: [['hide', 'Hide imported POI']],
  pending: [['verify', 'Verify and publish'], ['correct', 'Request corrections'], ['reject', 'Reject'], ['hide', 'Hide']],
  changes_requested: [['verify', 'Verify and publish'], ['reject', 'Reject'], ['hide', 'Hide']],
  approved: [['hide', 'Hide from map'], ['suspend', 'Suspend']],
  hidden: [['reactivate', 'Reverify and publish']],
  suspended: [['reactivate', 'Reverify and publish']],
}

function Decision({ row, save }) {
  const options = row.status === 'hidden' && (!row.category || !row.description || !row.positionNote) ? [] : actions[row.status] || []
  const [action, setAction] = useState(options[0]?.[0] || '')
  if (!options.length) return null
  const verifying = ['verify', 'reactivate'].includes(action)
  return <ActionForm label="Save POI decision" submit={values => save({ action, id: row._id, revision: row.revision,
    note: values.note, positionAccuracy: values.positionAccuracy, verified: values.verified === 'on' })}>
    <Field label="Decision"><select value={action} onChange={event => setAction(event.target.value)}>
      {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></Field>
    <Field label="Review evidence or reason"><textarea name="note" rows="2" maxLength="500" required /></Field>
    {verifying && <><Field label="Position accuracy"><select name="positionAccuracy" required>
      <option value="approximate">Approximate</option><option value="field_checked">Field checked</option><option value="surveyed">Surveyed</option>
    </select></Field><label className="ws-field"><input type="checkbox" name="verified" required /> I checked this POI and its source before publication</label></>}
  </ActionForm>
}

function PlaceRow({ row, refresh }) {
  async function save(input) { await request('admin-places', input); refresh(); return 'POI saved.' }
  return <article className="ws-business-row">
    <div className="ws-section-title"><div><h3>{row.name}</h3><p>{row.category || row.osmCategory || 'Uncategorized'} · {row.origin || 'manual'} · {row.sourceId || 'manual source'}</p></div><Status value={row.status} /></div>
    <p>{row.source?.label} · {row.source?.observedAt}</p>
    {row.reviewNote && <p>Review note · {row.reviewNote}</p>}
    <details><summary>Edit POI details{row.status === 'imported' ? ' before verification' : ''}</summary>
      <ActionForm label="Save draft for review" submit={values => save({ ...placePayload(values, row), action: 'update', id: row._id, revision: row.revision })}>
        <PlaceInputs record={row} admin />
      </ActionForm>
    </details>
    <details><summary>Review or hide</summary><Decision key={row.status + '-' + row.revision} row={row} save={save} /></details>
  </article>
}

export function AdminPlaces({ version, refresh }) {
  const [status, setStatus] = useState('')
  const [cursors, setCursors] = useState([''])
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (cursors.at(-1)) params.set('after', cursors.at(-1))
  const result = useData('admin-places?' + params, version)
  const rows = result.data?.records || []
  return <>
    <section className="ws-card"><h2>Create a reviewed POI draft</h2>
      <p>Imported OSM records stay unverified until edited and reviewed. Use the existing record when a place already exists.</p>
      <ActionForm reset label="Create POI draft" submit={async values => {
        await request('admin-places', { ...placePayload(values), action: 'create' }); refresh(); return 'Draft created.'
      }}><PlaceInputs admin /></ActionForm>
    </section>
    <section className="ws-card"><div className="ws-section-title"><h2>POI review</h2><Field label="Status"><select value={status} onChange={event => { setStatus(event.target.value); setCursors(['']) }}>
      <option value="">All</option>{['imported', 'pending', 'changes_requested', 'approved', 'hidden', 'suspended', 'rejected'].map(value => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
    </select></Field></div>
      {!result.data ? <Notice error={result.error} retry={refresh} /> : rows.length ? <div className="ws-list">{rows.map(row => <PlaceRow key={row._id} row={row} refresh={refresh} />)}</div> : <p className="ws-empty">No POIs in this view.</p>}
      <div className="ws-actions">{cursors.length > 1 && <button onClick={() => setCursors(values => values.slice(0, -1))}>Previous</button>}
        {result.data?.next && <button onClick={() => setCursors(values => [...values, result.data.next])}>Next</button>}</div>
    </section>
  </>
}
