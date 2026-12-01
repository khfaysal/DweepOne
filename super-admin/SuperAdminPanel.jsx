import { useState } from 'react'
import { passwordLimits } from '../password-policy.js'
import { Account } from '../shared/panels/Account'
import { request } from '../shared/request'
import { ActionForm, BookingList, Field, Heading, Notice, Stats, Status, Workspace, dayLabel, useData, usePanelLocation } from '../shared/panels/Workspace'
import { AdminPlaces } from './Places'

const navigation = [
  ['overview', 'Overview', 'explore'], ['reviews', 'Review queue', 'notice'], ['businesses', 'Businesses', 'shop'],
  ['places', 'Island POIs', 'island'],
  ['accounts', 'Account directory', 'group'], ['reservations', 'Reservations', 'ticket'],
  ['activity', 'Audit history', 'guide'], ['team', 'Admin team', 'essential'],
]
const decisions = {
  pending: [['approve', 'Approve'], ['correct', 'Request corrections'], ['reject', 'Reject']],
  approved: [['suspend', 'Suspend business']], suspended: [['reactivate', 'Reactivate business']],
}

export function SuperAdminPanel() { return <Account route="admin/dashboard" workspace={AdminWorkspace}/> }

function Review({ row, save }) {
  const options = decisions[row.status] || []
  const [decision, setDecision] = useState(options[0]?.[0])
  return <details><summary>Application details</summary>
    {row.photo && <img className="ws-photo" alt={row.name} src={row.photo.url}/>}
    <p>{row.description}</p><p>Business contact · {row.contact}</p>
    {row.reviewNote && <p>Last review · {row.reviewNote}</p>}
    {options.length > 0 && <ActionForm label="Save decision" submit={values => save({ action: decision, note: values.note, id: row._id, revision: row.revision || 0 })}>
      <Field label="Decision"><select value={decision} onChange={event => setDecision(event.target.value)}>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
      <Field label="Review note"><textarea name="note" rows="2" maxLength="1000" required={['correct', 'reject', 'suspend'].includes(decision)}/></Field>
    </ActionForm>}
  </details>
}
function BusinessList({ rows, save }) {
  return rows.length ? <div className="ws-list">{rows.map(row => <article key={row._id} className="ws-business-row">
    <div className="ws-section-title"><div><h3>{row.name}</h3><p>{row.category} · {row.location} · {dayLabel(row.createdAt)}</p></div><Status value={row.status}/></div>
    <Review key={row.status + '-' + (row.revision || 0)} row={row} save={save}/></article>)}</div> : <p className="ws-empty">No matching businesses.</p>
}
function TeamForm({ save }) {
  const { min, max } = passwordLimits('super_admin')
  return <details className="ws-card"><summary>Add administrative teammate</summary>
    <ActionForm reset label="Create teammate" submit={values => save({ ...values, action: 'teammate' })}>
      <Field label="Full name" name="name" maxLength="100"/><Field label="Email" type="email" name="email" maxLength="254" />
      <Field label={`Account password (${min}–${max} characters)`} name="password" type="password" minLength={min} maxLength={max} autoComplete="new-password"/>
      <Field label="Permissions"><select name="access"><option value="reviewer">Business reviews and audit history</option><option value="support">Account and booking lookup</option></select></Field>
    </ActionForm></details>
}
function Directory({ view, owner, save, version }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [cursor, setCursor] = useState([''])
  const after = cursor.at(-1)
  const params = new URLSearchParams({ view: view === 'reviews' ? 'businesses' : view, q: query, status: view === 'reviews' ? 'pending' : status, after })
  const [retry, setRetry] = useState(0)
  const result = useData('admin?' + params, version + '-' + retry)
  const rows = result.data?.records || []
  return <>
    {view === 'team' && <TeamForm save={save}/>}
    <section className="ws-card">
      <form className="ws-filter" onSubmit={event => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        setQuery(form.get('q').trim()); setStatus(form.get('status') || ''); setCursor([''])
      }}>
        <Field label="Search" name="q" required={false} maxLength="100" placeholder={view === 'activity' ? 'Action, person or subject' : view === 'reservations' ? 'Guest, business or item' : 'Name or contact'}/>
        {view === 'businesses' && <Field label="Application status"><select name="status"><option value="">All statuses</option>
          {['pending','approved','changes_requested','rejected','suspended'].map(key => <option key={key} value={key}>{key.replaceAll('_',' ')}</option>)}</select></Field>}
        <button type="submit">Apply filters</button>
      </form>
      {!result.data ? <Notice error={result.error} retry={() => setRetry(n => n + 1)}/> :
        ['reviews','businesses'].includes(view) ? <BusinessList rows={rows} save={save}/> :
        view === 'reservations' ? <BookingList rows={rows}/> : <div className="ws-list">
          {!rows.length && <p className="ws-empty">No matching records.</p>}
          {rows.map(row => view === 'activity' ? <article key={row._id}><div><h3>{row.action} · {row.subject}</h3><p>{row.actor} · {dayLabel(row.createdAt)}</p>
            {row.note && <p>{row.note}</p>}</div></article> : <article key={row._id}><div><h3>{row.name}</h3><p>{row.email}</p>
            <p>{row.role === 'super_admin' ? row.access || 'owner' : row.role} · Joined {dayLabel(row.createdAt)}</p></div>
            <div><Status value={row.disabled ? 'suspended' : 'active'}/>
              {owner && (row.role !== 'super_admin' || ['reviewer','support'].includes(row.access)) && <details><summary>Manage access</summary>
                <ActionForm label={row.disabled ? 'Reactivate account' : 'Suspend account'} submit={() => save({ action: row.disabled ? 'enable' : 'disable', id: row._id })}/></details>}</div></article>)}
        </div>}
      <div className="ws-actions">{cursor.length > 1 && <button onClick={() => setCursor(current => current.slice(0,-1))}>Previous page</button>}
        {result.data?.next && <button onClick={() => setCursor(current => [...current, result.data.next])}>Next page</button>}</div>
    </section>
  </>
}
function AdminWorkspace(props) {
  const { view, link } = usePanelLocation()
  const [version, setVersion] = useState(0)
  const [message, setMessage] = useState('')
  const refresh = () => setVersion(n => n + 1)
  const overview = useData('admin?view=overview', version)
  const data = overview.data
  const nav = navigation.filter(([key]) => key === 'places' ? ['owner', 'reviewer'].includes(props.user.access)
    : (data?.views || ['overview']).includes(key === 'reviews' ? 'businesses' : key))
    .map(([key, label, icon]) => [key, label, icon, link(key, null)])
  const active = nav.some(([key]) => key === view) ? view : 'overview'
  const counts = data?.counts || {}
  async function save(input) {
    await request('admin', input); setMessage('Saved. The action is recorded in audit history.'); refresh()
  }
  return <Workspace {...props} role="Super admin" nav={nav} active={active}>
    <Heading title={active === 'overview' ? 'Super admin dashboard' : nav.find(([key]) => key === active)?.[1]} hero={active === 'overview'}>
      {active === 'overview' ? 'Business approvals and operations across Saint Martin’s Island.' : undefined}</Heading>
    {message && <p role="status">{message}</p>}
    {!data ? <Notice error={overview.error} retry={refresh}/> : active === 'overview' ? <>
      <Stats rows={[[ 'Businesses', Object.values(counts).reduce((a,b) => a+b,0)], ['Awaiting review', counts.pending || 0],
        ['Approved', counts.approved || 0], ['Suspended', counts.suspended || 0]]}/>
      {data.views.includes('businesses') ? <section className="ws-card"><div className="ws-section-title"><h2>Next applications to review</h2><a href={link('reviews')}>Open review queue</a></div>
        {data.latest.length ? <BusinessList rows={data.latest} save={save}/> : <p className="ws-empty">The review queue is clear.</p>}</section> :
        <section className="ws-card"><h2>Guest support</h2><a href={link('reservations')}>Find a reservation</a></section>}
    </> : active === 'places' ? <AdminPlaces version={version} refresh={refresh} /> :
      <Directory key={active} view={active} owner={props.user.access === 'owner'} version={version} save={save}/>}
    <button onClick={refresh}>Refresh workspace</button>
  </Workspace>
}
