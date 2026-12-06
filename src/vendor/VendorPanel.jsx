import { ServiceRequestInbox } from '../shared/ServiceRequestInbox'
import { ServiceListingHeading } from '../shared/ServiceListingHeading'
import { TableReservations } from './TableReservations'
import { seaRouteCategories } from '../shared/searoute-categories'
import { seaCategories } from '../shared/sea-categories'
import { rideCategories } from '../shared/ride-categories'
import { foodCategories, foodListingTitle } from '../shared/food-categories'
import { stayCategories } from '../shared/stay-categories'
import { selectedPhotos, uploadPhotos } from './service-photos'
import { Profile } from './Profile'
import { profileComplete } from '../shared/vendor-profile'
import { useState, useRef } from 'react'
import { Account } from '../shared/panels/Account'
import { request } from '../shared/request'
import { ActionForm, Field, Heading, Notice, Stats, Status, Workspace, useData, usePanelLocation } from '../shared/panels/Workspace'
import { Inventory, PhotoForm } from './Inventory'
import { BusinessVisual, ActionDialog, DeleteAction } from '../shared/panels/WorkspaceVisuals'
import { ReviewFeedback } from '../shared/panels/ReviewFeedback'
import { Reservations } from './Reservations'
import { VendorPlaces } from './Places'

const navigation = [['home', 'Home', 'explore'], ['businesses', 'My businesses', 'shop'],
  ['inventory', 'Inventory & pricing', 'meal'], ['reservations', 'Reservations', 'ticket'], ['places', 'Map location', 'island'], ['add-services', 'Add Services', 'shop']]

export function VendorPanel({ route }) {
  return <Account route={route} workspace={VendorWorkspace} registrationRole={route === 'vendor/register' ? 'vendor' : undefined}/>
}
function Application({ business, profile, done }) {
  const created = useRef(null)
  const defaults = business || profile || {}
  const [category, setCategory] = useState(defaults.serviceType === 'searoute' || (!business && defaults.businessType === 'searoute') ? 'searoute' : defaults.serviceType === 'sea' || (!business && defaults.businessType === 'sea') ? 'sea' : defaults.serviceType === 'ride' || (!business && defaults.businessType === 'riding') ? 'ride' : defaults.category || 'hotel')
  const [foodCategory, setFoodCategory] = useState(defaults.foodCategory || '')
  const resubmit = business && ['changes_requested', 'rejected'].includes(business.status)
  return <ActionForm label={business ? (resubmit ? 'Submit changes for review' : 'Save business changes') : 'Submit application'} reset={!business} submit={async (values, form) => {
    const files = !business ? selectedPhotos(form) : []
    const result = created.current || await request('businesses', { location: business?.location, contact: business?.contact, ...values, category: ['ride', 'sea', 'searoute'].includes(category) ? 'other' : category, serviceType: ['ride', 'sea', 'searoute'].includes(category) ? category : 'other', action: business ? (resubmit ? 'resubmit' : 'edit') : 'create', id: business?._id, revision: business?.revision || 0 })
    if (!business) {
      created.current = result
      await uploadPhotos(files, input => request('vendor', { ...input, businessId: result.business._id }))
      created.current = null
    }
    done(result.business)
  }}>
    {!business && <Field label="Service photos (1–10, up to 3 MiB each)" type="file" name="photos" multiple accept="image/png,image/jpeg,image/webp"/>}
    {category === 'restaurant' && <p className="ws-wide ws-muted">Add one dish or menu offering per listing. Reuse your restaurant name for each dish, and choose a category or enter your own.</p>}
    {category === 'restaurant' && <Field label="Dish / menu item name" name="dishName" defaultValue={business?.dishName || ''} maxLength="120" placeholder="e.g. Chicken biryani" />}
    <Field label={category === 'restaurant' ? 'Restaurant / stall name' : 'Business name'} name="name" defaultValue={defaults.name} maxLength="120" />
    <Field label="Category"><select name="category" value={category} onChange={event => setCategory(event.target.value)}>
      <option value="hotel">Stay / accommodation</option><option value="restaurant">Food & Drinks</option><option value="ride">Rides</option><option value="sea">Sea Experiences</option><option value="searoute">SeaRoute</option><option value="other">Other tourism service</option></select></Field>
    {category === 'hotel' && <Field label="Stay category"><select name="stayCategory" required defaultValue={defaults.stayCategory || ''}>
      <option value="" disabled>Choose the type of property</option>{stayCategories.map(type => <option key={type.id} value={type.id}>{type.title}</option>)}
    </select></Field>}
    {category === 'restaurant' && <Field label="Food category"><select name="foodCategory" required value={foodCategory} onChange={event => setFoodCategory(event.target.value)}>
      <option value="" disabled>Choose a food category</option>{foodCategories.map(type => <option key={type.id} value={type.id}>{type.title}</option>)}<option value="custom">Add your own category…</option>
    </select></Field>}
    {category === 'restaurant' && foodCategory === 'custom' && <Field label="Your food category" name="foodCategoryLabel" defaultValue={defaults.foodCategoryLabel || ''} maxLength="60" placeholder="e.g. Grilled dishes" />}
    {category === 'ride' && <Field label="Ride category"><select name="rideCategory" required defaultValue={defaults.rideCategory || ''}>
      <option value="" disabled>Choose the type of ride</option>{rideCategories.map(type => <option key={type.id} value={type.id}>{type.title}</option>)}
    </select></Field>}
    {category === 'sea' && <Field label="Sea experience category"><select name="seaCategory" required defaultValue={defaults.seaCategory || ''}>
      <option value="" disabled>Choose the type of experience</option>{seaCategories.map(type => <option key={type.id} value={type.id}>{type.title}</option>)}
    </select></Field>}
    {category === 'searoute' && <Field label="SeaRoute category"><select name="seaRouteCategory" required defaultValue={defaults.seaRouteCategory || ''}>
      <option value="" disabled>Choose the route service</option>{seaRouteCategories.map(type => <option key={type.id} value={type.id}>{type.title}</option>)}
    </select></Field>}
    <>
      <Field label="Location (optional)" name="location" required={false} defaultValue={defaults.location} maxLength="200" />
      <Field label="Business contact (optional)" name="contact" required={false} defaultValue={defaults.contact} maxLength="150" />
    </>
    <fieldset className="ws-wide ws-map-location"><legend>Exact location on Google Maps</legend>
      <p>In Google Maps, drop a pin at your public entrance, pickup point, experience meeting point or boarding/ticket-office location and copy its latitude and longitude. Visitors use this pin for directions and distance. Leave both fields blank if you haven’t confirmed the location.</p>
      <div className="ws-map-fields">
        <Field label="Latitude (optional)" name="mapLatitude" type="number" min="-90" max="90" step="any" required={false} defaultValue={defaults.mapLocation?.latitude ?? ''} />
        <Field label="Longitude (optional)" name="mapLongitude" type="number" min="-180" max="180" step="any" required={false} defaultValue={defaults.mapLocation?.longitude ?? ''} />
      </div>
    </fieldset>
    <label className="ws-field ws-wide">{category === 'restaurant' ? 'Dish description' : 'Short bio or motto'}<textarea required name="description" rows="3" maxLength="1500" placeholder="Tell us what your business offers in a sentence or two." defaultValue={defaults.description}/></label>
  </ActionForm>
}
function VendorWorkspace(props) {
  const { view, businessId, link } = usePanelLocation()
  const [version, setVersion] = useState(0)
  const [notice, setNotice] = useState('')
  const refresh = () => setVersion(value => value + 1)
  const list = useData('businesses', version)
  const profileResult = useData('vendor?view=profile', version)
  const profile = profileResult.data?.profile
  const rows = list.data?.businesses || []
  const selected = rows.find(row => row._id === businessId) || rows[0]
  const info = useData(selected && 'vendor?businessId=' + selected._id, version)
  const business = info.version === version && info.data ? info.data.business : selected
  const active = view === 'profile' || navigation.some(([key]) => key === view) ? view : 'home'
  const nav = navigation.map(([key, label, icon]) => [key, label, icon, link(key, selected?._id)])
  async function save(input, serviceId = selected._id) {
    const result = await request('vendor', { ...input, businessId: serviceId })
    setNotice(input.action === 'reserve' ? 'Reservation confirmed.' : input.action === 'cancel' ? 'Reservation cancelled.' : 'Changes saved.')
    refresh()
    return input.action === 'item' ? result : undefined
  }
  const done = row => { setNotice(row.status === 'pending' ? 'Application saved and awaiting admin review.' : 'Business changes saved.'); refresh(); window.location.hash = link('businesses', row._id) }
  const heading = { profile: 'Business profile', home: 'Home', businesses: 'My businesses', inventory: 'Inventory & pricing', reservations: 'Reservations', places: 'Map location', 'add-services': 'Add Services' }[active]
  return <Workspace {...props} role="Vendor" nav={nav} active={active} profileHref={link('profile', selected?._id)} profilePhoto={profile?.photo}>
    {active !== 'profile' && <Heading title={heading} hero={active === 'home'}>{active === 'home' ? 'Manage your island businesses and guest reservations.' : undefined}</Heading>}
    {notice && <p role="status">{notice}</p>}
    <ServiceRequestInbox vendor active={active === 'reservations'} href={link('reservations')}/>
    <TableReservations active={active === 'reservations'} link={link}/>
    {!list.data ? <Notice error={list.error} retry={refresh}/> : <>
      {active === 'profile' && (!profileResult.data ? <Notice error={profileResult.error} retry={refresh}/> : <Profile profile={profile} user={props.user} done={() => { setNotice('Business profile saved. New applications will use these details.'); refresh() }}/>) }
      {active === 'home' && profileResult.data && !profileComplete(profile) && <section className="ws-card"><h2>Set up your business profile</h2><p>Reuse your business details and help super admins review your service requests.</p><a href={link('profile')}>Manage business profile</a></section>}
      {['home', 'businesses'].includes(active) && <Stats rows={[[ 'Service posts', rows.length ], ['Approved', rows.filter(row => row.status === 'approved').length],
        ['Awaiting review', rows.filter(row => row.status === 'pending').length], ['Need corrections', rows.filter(row => row.status === 'changes_requested').length]]}/>}
      {selected && ['inventory', 'reservations', 'places'].includes(active) && <section className="ws-card ws-selection"><div className="ws-section-title"><Field label="Selected service"><select value={selected._id}
        onChange={event => { setNotice(''); window.location.hash = link(active, event.target.value) }}>{rows.map(row => <option value={row._id} key={row._id}>{foodListingTitle(row)}{row.dishName ? ' — ' + row.name : ''}</option>)}</select></Field>
        <Status value={business.status}/></div><p>{business.location || 'Location not added'} · {business.category}</p>
        <ReviewFeedback business={business}/></section>}
      {active === 'home' && <section className="ws-card"><h2>{selected ? 'Business portfolio' : 'Register your first business'}</h2>
        {rows.length ? <div className="ws-portfolio">{rows.map(row => <article key={row._id}><BusinessVisual business={row} compact/><div className="ws-portfolio-body"><Status value={row.status}/><ServiceListingHeading listing={row} href={link('businesses', row._id)}/><p>{row.description}</p><span className="ws-muted">{row.location || 'Saint Martin’s Island'}</span></div></article>)}</div> :
          <p>Submit your hotel, restaurant, or tourism service for review.</p>}
        <a className="ws-button" href={link(rows.length ? 'businesses' : 'add-services')}>{rows.length ? 'Manage service posts' : 'Add Services'}</a></section>}
      {active === 'businesses' && <>
        <section className="ws-card"><h2>All your service posts</h2><p>Track every submission and its admin review status. Approved posts are visible to clients.</p>
        {rows.length ? <div className="ws-portfolio">{rows.map(business => <article key={business._id}>
          <BusinessVisual business={business} compact/>
          <div className="ws-portfolio-body"><div className="ws-section-title"><div><span className="ws-kicker">SERVICE POST</span><ServiceListingHeading listing={business}/></div><Status value={business.status}/></div>
            <p className="ws-business-bio">{business.description}</p>
            <div className="ws-business-meta"><span>{business.location || 'Location not added'}</span><span>{business.contact || 'Contact not added'}</span></div>
            <ReviewFeedback business={business}/>
            <div className="ws-card-actions">
              <ActionDialog key={business.revision || 0} label="Edit" title="Edit service post">{close => <Application business={business} done={row => { done(row); close() }}/>}</ActionDialog>
              <DeleteAction name={foodListingTitle(business)} onDelete={async () => {
                await request('businesses', { action: 'delete', id: business._id, revision: business.revision || 0 })
                setNotice('Business deleted.'); refresh(); window.location.hash = link('businesses', null)
              }}/>
            </div>
            <ActionDialog label="Manage photos" title="Service photos" icon="camera">{() => <PhotoForm save={input => save(input, business._id)} />}</ActionDialog>
            <div className="ws-card-actions"><a href={link('inventory', business._id)}>Inventory & pricing</a><a href={link('reservations', business._id)}>Reservations</a></div>
          </div>
        </article>)}</div> : <p>No service posts yet. Use Add Services to submit your first post for admin review.</p>}
        </section>
      </>}
      {active === 'add-services' && <section className="ws-card ws-application-card"><span className="ws-kicker">GROW YOUR ISLAND BUSINESS</span><h2>Add a service</h2><p>Your saved profile fills in the details below. Adjust them for this service if needed. After approval, add inventory, availability, photos, and prices.</p><a href={link('profile')}>Edit your business profile</a>{!profileResult.data ? <Notice error={profileResult.error} retry={refresh}/> : <Application key={profile?.updatedAt || 'new'} profile={profile} done={done}/>}</section>}
      {active === 'places' && <VendorPlaces business={business} version={version} refresh={refresh} />}
      {['inventory','reservations'].includes(active) && (!business ? <section className="ws-card"><p>Register a business to get started.</p><a href={link('add-services')}>Add Services</a></section> :
        !info.data ? <Notice error={info.error} retry={refresh}/> :
        active === 'reservations' ? <Reservations key={business._id + '-' + version} business={business} items={info.data.items} initial={info.data.reservations} save={save}/> :
        (business.status === 'approved' || info.data.items.length > 0) ? <Inventory key={business._id} version={version} business={business} items={info.data.items} save={save}/> :
        <section className="ws-card"><h2>Inventory opens after approval</h2><p>Check the application status and review note for {business.name}.</p></section>)}
      <button onClick={refresh}>Refresh workspace</button>
    </>}
  </Workspace>
}
