import { useState } from 'react'
import { Account } from '../shared/panels/Account'
import { request } from '../shared/request'
import { ActionForm, Field, Heading, Notice, Stats, Status, Workspace, useData, usePanelLocation } from '../shared/panels/Workspace'
import { Inventory, PhotoForm } from './Inventory'
import { Reservations } from './Reservations'
import { VendorPlaces } from './Places'

const navigation = [['overview', 'Overview', 'explore'], ['businesses', 'My businesses', 'shop'],
  ['places', 'Map location', 'island'], ['inventory', 'Inventory & pricing', 'meal'], ['reservations', 'Reservations', 'ticket']]

export function VendorPanel({ route }) {
  return <Account route={route} workspace={VendorWorkspace} registrationRole={route === 'vendor/register' ? 'vendor' : undefined}/>
}
function Application({ business, done }) {
  return <ActionForm label={business ? 'Resubmit application' : 'Submit application'} reset={!business} submit={async values => {
    const result = await request('businesses', { ...values, action: business ? 'resubmit' : 'create', id: business?._id })
    done(result.business)
  }}>
    <Field label="Business name" name="name" defaultValue={business?.name} maxLength="120" />
    <Field label="Category"><select name="category" defaultValue={business?.category || 'hotel'}>
      <option value="hotel">Hotel</option><option value="restaurant">Restaurant</option><option value="other">Other tourism service</option></select></Field>
    <Field label="Location" name="location" defaultValue={business?.location} maxLength="200" />
    <Field label="Business phone or email" name="contact" defaultValue={business?.contact} maxLength="150" />
    <label className="ws-field ws-wide">Description and available services<textarea required name="description" rows="3" maxLength="1500" defaultValue={business?.description}/></label>
  </ActionForm>
}
function VendorWorkspace(props) {
  const { view, businessId, link } = usePanelLocation()
  const [version, setVersion] = useState(0)
  const [notice, setNotice] = useState('')
  const refresh = () => setVersion(value => value + 1)
  const list = useData('businesses', version)
  const rows = list.data?.businesses || []
  const selected = rows.find(row => row._id === businessId) || rows[0]
  const info = useData(selected && 'vendor?businessId=' + selected._id, version)
  const business = info.data?.business || selected
  const active = navigation.some(([key]) => key === view) ? view : 'overview'
  const nav = navigation.map(([key, label, icon]) => [key, label, icon, link(key, selected?._id)])
  async function save(input) {
    await request('vendor', { ...input, businessId: selected._id })
    setNotice(input.action === 'reserve' ? 'Reservation confirmed.' : input.action === 'cancel' ? 'Reservation cancelled.' : 'Changes saved.')
    refresh()
  }
  const done = row => { setNotice('Application submitted for review.'); refresh(); window.location.hash = link('businesses', row._id) }
  const heading = { overview: 'Vendor dashboard', businesses: 'My businesses', places: 'Map location', inventory: 'Inventory & pricing', reservations: 'Reservations' }[active]
  return <Workspace {...props} role="Vendor" nav={nav} active={active}>
    <Heading title={heading} hero={active === 'overview'}>{active === 'overview' ? 'Manage your island businesses and guest reservations.' : undefined}</Heading>
    {notice && <p role="status">{notice}</p>}
    {!list.data ? <Notice error={list.error} retry={refresh}/> : <>
      {active === 'overview' && <Stats rows={[[ 'Businesses', rows.length ], ['Approved', rows.filter(row => row.status === 'approved').length],
        ['Awaiting review', rows.filter(row => row.status === 'pending').length], ['Need corrections', rows.filter(row => row.status === 'changes_requested').length]]}/>}
      {selected && <section className="ws-card"><div className="ws-section-title"><Field label="Selected business"><select value={selected._id}
        onChange={event => { setNotice(''); window.location.hash = link(active, event.target.value) }}>{rows.map(row => <option value={row._id} key={row._id}>{row.name}</option>)}</select></Field>
        <Status value={business.status}/></div><p>{business.location} · {business.category}</p>
        {business.reviewNote && <p><b>Review note</b> · {business.reviewNote}</p>}</section>}
      {active === 'overview' && <section className="ws-card"><h2>{selected ? 'Business portfolio' : 'Register your first business'}</h2>
        {rows.length ? <div className="ws-list">{rows.map(row => <article key={row._id}><div><a href={link('businesses', row._id)}>{row.name}</a><p>{row.location} · {row.category}</p></div><Status value={row.status}/></article>)}</div> :
          <p>Submit your hotel, restaurant, or tourism service for review.</p>}
        <a className="ws-button" href={link('businesses')}>Manage business applications</a></section>}
      {active === 'businesses' && <>
        {business && <section key={business._id} className="ws-card"><h2>{business.name}</h2><p>{business.description}</p><p>{business.contact}</p>
          {business.photo && <img className="ws-photo" src={business.photo.url} alt={business.name} />}
          {['approved','pending','changes_requested'].includes(business.status) && <PhotoForm save={save} />}
          {business.status === 'approved' && <details><summary>Edit service information</summary>
            <ActionForm label="Save business details" submit={values => save({ ...values, action: 'details' })}>
              <Field label="Business contact" name="contact" defaultValue={business.contact} maxLength="150" />
              <Field label="Services and description"><textarea name="description" required defaultValue={business.description} maxLength="1500" /></Field>
            </ActionForm></details>}
          {business.status === 'changes_requested' && <><h3>Correct your application</h3><Application business={business} done={done}/></>}
        </section>}
        <section className="ws-card"><h2>New business application</h2><Application done={done}/></section></>}
      {active === 'places' && <VendorPlaces business={business} version={version} refresh={refresh} />}
      {['inventory','reservations'].includes(active) && (!business ? <section className="ws-card"><p>Register a business to get started.</p><a href={link('businesses')}>Open applications</a></section> :
        !info.data ? <Notice error={info.error} retry={refresh}/> :
        active === 'reservations' ? <Reservations key={business._id + '-' + version} business={business} items={info.data.items} initial={info.data.reservations} save={save}/> :
        business.status === 'approved' ? <Inventory key={business._id} version={version} business={business} items={info.data.items} save={save}/> :
        <section className="ws-card"><h2>Inventory opens after approval</h2><p>Check the application status and review note for {business.name}.</p></section>)}
      <button onClick={refresh}>Refresh workspace</button>
    </>}
  </Workspace>
}
