import { AdminTravelNotices } from './TravelNotices'
import { ServiceListingHeading } from '../shared/ServiceListingHeading'
import { AdminProfile } from './AdminProfile'
import { Icon } from '../shared/Brand'
import { VendorProfileSummary } from '../shared/panels/VendorProfileSummary'
import { useId, useRef, useState } from 'react'
import { passwordLimits } from '../shared/password-policy.js'
import { Account } from '../shared/panels/Account'
import { BusinessVisual } from '../shared/panels/WorkspaceVisuals'
import { ReviewFeedback } from '../shared/panels/ReviewFeedback'
import { AdminPlaces } from './Places'
import { AdminPlasticLoopHistory } from './PlasticLoopHistory'
import { AdminWasteReports } from './WasteReports'
import { request } from '../shared/request'
import { ActionForm, Field, Heading, Notice, Stats, Status, Workspace, dayLabel, money, useData, usePanelLocation } from '../shared/panels/Workspace'

const navigation = [
  ['overview', 'Home', 'explore'], ['reviews', 'Service approvals', 'notice'], ['businesses', 'Businesses', 'shop'],
  ['accounts', 'Account directory', 'group'], ['reservations', 'Reservations', 'ticket'],
  ['activity', 'Audit history', 'guide'], ['team', 'Admin team', 'essential'], ['places', 'Island POIs', 'island'], ['island-history', 'Island history', 'island'], ['travel-notices', 'Travel Notice', 'notice'], ['plasticloop', 'PlasticLoop', 'recycle'],
]
const decisions = {
  pending: [['approve', 'Approve'], ['correct', 'Request corrections'], ['reject', 'Reject']],
  approved: [['correct', 'Request improvements'], ['suspend', 'Suspend business']], suspended: [['reactivate', 'Reactivate business']],
}

export function SuperAdminPanel() { return <Account route="admin/dashboard" workspace={AdminWorkspace}/> }

function ServiceReview({ row }) {
  const [retry, setRetry] = useState(0)
  const result = useData('admin?view=business-inventory&id=' + row._id, (row.revision || 0) + '-' + retry)
  if (!result.data) return <Notice error={result.error} retry={() => setRetry(value => value + 1)}/>
  return <div className="ws-group"><h4>Service items ({result.data.items.length})</h4>
    {!result.data.items.length && <p>No inventory yet. New businesses add inventory after approval.</p>}
    {result.data.items.map(item => <div className="admin-service-item" key={item._id}><BusinessVisual compact business={{ ...item, category: row.category }}/><h4>{item.name}</h4><p>{item.kind} · {money(item.price)} · {item.available ? 'Available' : 'Unavailable'}</p>
      {item.kind === 'room' && <p>{item.capacity} rooms · Thu–Sat: {money(item.weekendPrice ?? item.price)}</p>}
      {item.kind === 'menu' && <p>{(item.mealPeriods || ['breakfast', 'lunch', 'evening', 'dinner']).join(', ')}</p>}
    </div>)}
  </div>
}
function Review({ row, save }) {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)
  const headingId = useId()
  const options = decisions[row.status] || []
  const [decision, setDecision] = useState('')
  return <>
    <button type="button" className="ws-primary admin-review-button" onClick={() => { setOpen(true); dialog.current.showModal() }}>Review application <Icon name="check" size={18}/></button>
    <dialog className="ws-dialog admin-review-dialog" ref={dialog} aria-labelledby={headingId} onClose={() => setOpen(false)}>
      <div className="ws-dialog-heading"><div><span className="ws-kicker">SERVICE APPLICATION</span><ServiceListingHeading listing={row} level="h2" id={headingId}/><p>{row.category} · Submitted {dayLabel(row.createdAt)}</p></div><button type="button" className="ws-dialog-close" aria-label="Close application" onClick={() => dialog.current.close()}><Icon name="close" size={20}/></button></div>
      <Status value={row.status}/>
      <div className="admin-application-summary"><BusinessVisual business={row}/><div><h3>About this service</h3><p>{row.description}</p><dl><dt>Location</dt><dd>{row.location || 'Not provided'}</dd><dt>Business contact</dt><dd>{row.contact || 'Not provided'}</dd></dl></div></div>

    <VendorProfileSummary profile={row.vendorProfile}/>
    <ReviewFeedback business={row}/>
    {open && <ServiceReview row={row}/>}
    {options.length > 0 && <section className="admin-decision"><h3>Your review decision</h3><p>Review the service photos, business details and vendor profile before making your decision.</p><ActionForm label={options.find(([key]) => key === decision)?.[1] || 'Save decision'} submit={async values => { await save({ action: decision, note: values.note, changeArea: values.changeArea, suggestion: values.suggestion, id: row._id, revision: row.revision || 0 }); dialog.current?.close() }}>
      <Field label="Decision"><select required value={decision} onChange={event => setDecision(event.target.value)}>
        <option value="">Choose a decision</option>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field>
      {decision === 'correct' && <Field label="Where should the vendor make changes?" name="changeArea" maxLength="200" placeholder="Business bio, room details, menu prices…"/>}
      <Field label={decision === 'correct' ? 'What needs to change, and why?' : 'Review note'}><textarea name="note" rows="2" maxLength="1000" required={['correct', 'reject', 'suspend'].includes(decision)}/></Field>
      {decision === 'correct' && <>
        <Field label="Suggested improvements"><textarea name="suggestion" required rows="3" maxLength="1000" placeholder="Give the vendor specific instructions or an example of the information needed."/></Field>
        <p>The vendor will see this feedback in their workspace. New inventory and reservations pause until the changes are resubmitted and approved.</p>
      </>}
    </ActionForm></section>}
    </dialog>
  </>
}
function BusinessList({ rows, save }) {
  return rows.length ? <div className="ws-review-grid">{rows.map(row => <article key={row._id} className="ws-business-row">
    <BusinessVisual business={row} compact/><div className="ws-review-body">
    <div className="ws-section-title"><div><ServiceListingHeading listing={row}/><p>{row.category} · {row.location} · {dayLabel(row.createdAt)}</p></div><Status value={row.status}/></div>
    <Review key={row.status + '-' + (row.revision || 0)} row={row} save={save}/></div></article>)}</div> : <p className="ws-empty">No matching businesses.</p>
}
function ProviderList({ rows, save }) {
  return rows.length ? <div className="admin-provider-list">{rows.map(provider => <article className="ws-card" key={provider._id}>
    <div className="ws-section-title"><div><span className="ws-kicker">SERVICE PROVIDER</span><h2>{provider.vendorProfile?.name || provider.name}</h2><p>Owner: {provider.vendorProfile?.ownerName || provider.name}</p></div><Status value={provider.disabled ? 'suspended' : 'active'}/></div>
    <dl className="ws-profile-details"><div><dt>Account holder</dt><dd>{provider.name}</dd></div><div><dt>Email</dt><dd>{provider.vendorProfile?.email || provider.email}</dd></div><div><dt>Phone / contact</dt><dd>{provider.vendorProfile?.contact || 'Not provided'}</dd></div><div><dt>Location</dt><dd>{provider.vendorProfile?.location || 'Not provided'}</dd></div></dl>
    {provider.vendorProfile?.description && <p>{provider.vendorProfile.description}</p>}
    <h3 className="admin-provider-services">Services ({provider.services.length})</h3>
    {provider.services.length ? <div className="ws-list">{provider.services.map(service => <article key={service._id}><div><ServiceListingHeading listing={service}/><p>{service.category} · {service.location || 'Location not provided'}</p><p>{service.description}</p><Status value={service.status}/></div><Review key={service._id + '-' + (service.revision || 0)} row={service} save={save}/></article>)}</div> : <p className="ws-empty">This provider has not submitted any services yet.</p>}
  </article>)}</div> : <p className="ws-empty">No matching service providers.</p>
}
function ReservationDirectory({ rows }) {
  return rows.length ? <div className="admin-table-scroll"><table className="admin-reservations"><caption>Client and guest reservations across all providers</caption><thead><tr><th>Client / guest</th><th>Hotel / restaurant / provider</th><th>Room / table / service</th><th>Reservation dates</th><th>Quantity</th><th>Total</th><th>Status</th></tr></thead><tbody>{rows.map(row => <tr key={row._id}>
    <td><strong>{row.guest}</strong><span>{row.contact}</span></td><td><strong>{row.businessName}</strong><span>{{ room: 'Hotel', seating: 'Restaurant', service: 'Other service' }[row.kind] || 'Service'}</span></td><td>{row.itemName}</td><td>{dayLabel(row.date)}{row.end && <span>Check-out: {dayLabel(row.end)}</span>}{row.slot && <span>{row.slot} (Dhaka)</span>}</td><td>{row.quantity}</td><td>{money(row.total)}</td><td><Status value={row.status}/></td>
  </tr>)}</tbody></table></div> : <p className="ws-empty">No reservations match these filters.</p>
}
function TeamForm({ save }) {
  const { min, max } = passwordLimits('super_admin')
  return <details className="ws-card"><summary>Add administrative teammate</summary>
    <ActionForm reset label="Create teammate" submit={values => save({ ...values, action: 'teammate' })}>
      <Field label="Full name" name="name" maxLength="100"/><Field label="Email" type="email" name="email" maxLength="254" />
      <Field label={`Account password (${min}–${max} characters)`} name="password" type="password" minLength={min} maxLength={max} autoComplete="new-password"/>
      <Field label="Permissions"><select name="access"><option value="reviewer">Business reviews and audit history</option><option value="support">Account and booking lookup</option><option value="collector">Assigned waste reports</option></select></Field>
    </ActionForm></details>
}
function Directory({ view, owner, save, version }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [cursor, setCursor] = useState([''])
  const after = cursor.at(-1)
  const params = new URLSearchParams({ view: view === 'reviews' ? 'businesses' : view === 'businesses' ? 'providers' : view, category, q: query, status: view === 'reviews' ? 'pending' : status, after })
  const [retry, setRetry] = useState(0)
  const result = useData('admin?' + params, version + '-' + retry)
  const rows = result.data?.records || []
  return <>
    {view === 'team' && <TeamForm save={save}/>}
    <section className="ws-card">
      <form className="ws-filter" onSubmit={event => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        setQuery(form.get('q').trim()); setStatus(form.get('status') || ''); setCategory(form.get('category') || ''); setCursor([''])
      }}>
        <Field label="Search" name="q" required={false} maxLength="100" placeholder={view === 'activity' ? 'Action, person or subject' : view === 'reservations' ? 'Client name, contact, hotel or restaurant' : 'Name or contact'}/>
        {view === 'reservations' && <>
          <Field label="Service type"><select name="category"><option value="">All service types</option><option value="hotel">Hotels</option><option value="restaurant">Restaurants</option><option value="other">Other services</option></select></Field>
          <Field label="Reservation status"><select name="status"><option value="">All statuses</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option></select></Field>
        </>}
        <button type="submit">Apply filters</button>
      </form>
      {!result.data ? <Notice error={result.error} retry={() => setRetry(n => n + 1)}/> :
        view === 'businesses' ? <ProviderList rows={rows} save={save}/> :
        view === 'reviews' ? <BusinessList rows={rows} save={save}/> :
        view === 'reservations' ? <ReservationDirectory rows={rows}/> : <div className="ws-list">
          {!rows.length && <p className="ws-empty">No matching records.</p>}
          {rows.map(row => view === 'activity' ? <article key={row._id}><div><h3>{row.action} · {row.subject}</h3><p>{row.actor} · {dayLabel(row.createdAt)}</p>
            {row.note && <p>{row.note}</p>}</div></article> : <article key={row._id}><div><h3>{row.name}</h3><p>{row.email}</p>
            <p>{row.role === 'super_admin' ? row.access || 'owner' : row.role} · Joined {dayLabel(row.createdAt)}</p></div>
            <div><Status value={row.disabled ? 'suspended' : 'active'}/>
              {owner && (row.role !== 'super_admin' || ['reviewer','support','collector'].includes(row.access)) && <details><summary>Manage access</summary>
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
  const profileResult = useData('admin?view=profile', version)
  const [savedProfile, setSavedProfile] = useState(null)
  const profile = savedProfile || profileResult.data?.profile
  const data = overview.data
  const nav = navigation.filter(([key]) => (['travel-notices', 'island-history'].includes(key) && props.user.access === 'owner') || key === 'plasticloop' || (key === 'places' ? ['owner', 'reviewer'].includes(props.user.access) : (data?.views || ['overview']).includes(key === 'reviews' ? 'businesses' : key)))
    .map(([key, label, icon]) => [key, label, icon, link(key, null)])
  const active = view === 'profile' || nav.some(([key]) => key === view) ? view : 'overview'
  const counts = data?.counts || {}
  async function save(input) {
    await request('admin', input); setMessage('Saved. The action is recorded in audit history.'); refresh()
  }
  return <Workspace {...props} user={{ ...props.user, name: profile?.name || props.user.name }} profilePhoto={profile?.photo} role="Super admin" nav={nav} active={active} profileHref={link('profile', null)}>
    {active === 'overview' ? <section className="admin-welcome"><div><span className="ws-kicker">DWEEP ONE / SUPER ADMIN</span><h1>Great island experiences<br/>begin with your approval.</h1><p>Welcome, {profile?.name || props.user.name}. Review services, guide vendors, and keep the island experience exceptional.</p>
      {data?.views.includes('businesses') && <a className="ws-button" href={link('reviews')}>Review pending services <Icon name="check" size={18}/></a>}</div>
      <div className="admin-review-count"><Icon name="notice" size={30}/><strong>{data ? counts.pending || 0 : '—'}</strong><span>services awaiting review</span><small>Every application deserves a careful look.</small></div>
    </section> : <Heading title={active === 'profile' ? 'Administrator profile' : nav.find(([key]) => key === active)?.[1]}/>}

    {active === 'overview' && props.user.access === 'owner' && <section className="ws-card" aria-labelledby="admin-carousel-heading">
      <div className="ws-section-title"><div><span className="ws-kicker">HOMEPAGE PHOTO CAROUSEL</span><h2 id="admin-carousel-heading">Saint Martin Through the Years</h2></div><a className="ws-button" href={link('island-history', null)}>Add carousel photos <span aria-hidden="true">↗</span></a></div>
      <p>Upload photos of Saint Martin from the 1990s to today. Add a year and caption, then publish them to the carousel every visitor can see.</p>
      <p>You can also edit, replace or unpublish existing photos from this section.</p>
    </section>}
    {message && <p role="status">{message}</p>}
    {active === 'island-history' ? <AdminPlasticLoopHistory version={version} refresh={refresh}/> : !data ? <Notice error={overview.error} retry={refresh}/> : active === 'profile' ? (profile ? <AdminProfile profile={profile} nav={nav} done={next => { setSavedProfile(next); setMessage('Profile updated.'); refresh() }}/> : <Notice error={profileResult.error} retry={refresh}/>) : active === 'overview' ? <>

      <Stats rows={[[ 'Businesses', Object.values(counts).reduce((a,b) => a+b,0)], ['Awaiting review', counts.pending || 0],
        ['Approved', counts.approved || 0], ['Suspended', counts.suspended || 0]]}/>
      <div className="admin-shortcuts">{nav.filter(([key]) => ['reviews', 'businesses', 'activity'].includes(key)).map(([key, label, icon, href]) => <a key={key} href={href}><Icon name={icon} size={24}/><div><strong>{label}</strong><span>{{ reviews: 'Approve, return or decline applications', businesses: 'Browse providers and their individual services', activity: 'Trace decisions and account changes' }[key]}</span></div></a>)}</div>
      {data.views.includes('businesses') ? <section className="ws-card"><div className="ws-section-title"><h2>Next applications to review</h2><a href={link('reviews')}>Open review queue</a></div>
        {data.latest.length ? <BusinessList rows={data.latest} save={save}/> : <p className="ws-empty">The review queue is clear.</p>}</section> :
        props.user.access === 'collector' ? <section className="ws-card"><h2>Assigned waste reports</h2><a href={link('plasticloop')}>Open locations</a></section> :
        <section className="ws-card"><h2>Guest support</h2><a href={link('reservations')}>Find a reservation</a></section>}
    </> : active === 'travel-notices' ? <AdminTravelNotices version={version} refresh={refresh}/> : active === 'places' ? <AdminPlaces version={version} refresh={refresh}/> : active === 'plasticloop' ? <AdminWasteReports owner={props.user.access === 'owner'} version={version}/> : <Directory key={active} view={active} owner={props.user.access === 'owner'} version={version} save={save}/>}
    <button onClick={refresh}>Refresh workspace</button>
  </Workspace>
}
