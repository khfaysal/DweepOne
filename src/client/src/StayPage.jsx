import { ServiceBooking } from './ServiceBooking'
import { listingPhotoUrls } from '../../shared/listing-photos'
import { ListingLocation } from './ListingLocation'
import { WatchThroughYourEyes } from './WatchThroughYourEyes'
import { useEffect, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { stayCategories } from '../../shared/stay-categories'
import { request } from '../../shared/request'

export function StayArt() {
  return <div className="stay-art" aria-hidden="true"><span className="stay-art-sun"><Icon name="sunset" size={38} /></span><span className="stay-art-main"><Icon name="hotel" size={88} /></span><span className="stay-art-cottage"><Icon name="cottage" size={42} /></span><span className="stay-art-palm"><Icon name="island" size={42} /></span><span className="stay-art-waves"><Icon name="water" size={34} /></span></div>
}

function PropertyCard({ property }) {
  const photos = listingPhotoUrls(property)
  return <article className="stay-property">
    {photos.length ? <img className="stay-cover" src={photos[0]} alt={`${property.name} — owner photo`} loading="lazy" /> : <div className="stay-cover stay-no-photo"><Icon name="hotel" size={36} /><span>Photos coming soon</span></div>}
    <div className="stay-property-body"><p className="dash-kicker">{stayCategories.find(type => type.id === property.stayCategory)?.title}</p><h3>{property.name}</h3>{property.location && <p>{property.location}</p>}
      <details><summary>View property & services</summary><p>{property.description}</p><ListingLocation property={property} />{photos.length > 0 && <div className="stay-photo-gallery">{photos.map((photo, index) => <a href={photo} key={photo} target="_blank" rel="noreferrer"><img src={photo} alt={`${property.name} — property view ${index + 1}`} loading="lazy" /></a>)}</div>}
        <WatchThroughYourEyes />
        <p className="stay-property-note">Property details and photographs provided by the owner. Confirm dates, room availability and included services with the property before making plans.</p>
      </details>
      <ServiceBooking property={property} type="stay"/>
    </div>
  </article>
}

export function StayContent() {
  const [properties, setProperties] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setStatus('loading')
    request('businesses?view=stays').then(data => {
      if (active) { setProperties(data.businesses); setStatus('ready') }
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false }
  }, [attempt])
  const empty = (gallery = false) => <div className="stay-empty"><Icon name={gallery ? 'camera' : 'stay'} size={30} /><div><h3>{status === 'loading' ? 'Checking island stays…' : status === 'error' ? 'Listings are temporarily unavailable' : gallery ? 'The island collection is on its way' : 'No stays listed yet'}</h3><p>{status === 'error' ? 'Please try again shortly to see vendor listings.' : status === 'loading' ? 'Looking for properties shared by island hosts.' : gallery ? 'Once hosts add their properties, discover their services, spaces and sea views here.' : 'Properties will appear here when island hosts add a listing in this category and it is approved.'}</p></div></div>
  return <>
    <main className="stay-content">
      <div className="stay-intro"><p className="dash-kicker">FIND YOUR ISLAND STAY</p><h2>A place for every kind of escape.</h2><p>From seaside comfort to a quiet cottage, discover stays shared by local hosts.</p></div>
      {status === 'error' && <div className="stay-load-error" role="alert">We couldn’t load the property collection. <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>}
      {stayCategories.map(type => {
        const matches = properties.filter(property => property.stayCategory === type.id)
        return <section className="stay-category" key={type.id} aria-labelledby={`stay-${type.id}`}><header><span className="stay-category-icon"><Icon name={type.icon} size={29} /></span><div><h2 id={`stay-${type.id}`}>{type.title}</h2><p>{type.description}</p></div>{status === 'ready' && <span className="stay-count">{matches.length} {matches.length === 1 ? 'property' : 'properties'}</span>}</header>{matches.length ? <div className="stay-property-grid">{matches.map(property => <PropertyCard key={property._id} property={property} />)}</div> : empty()}</section>
      })}
      <section className="stay-collection" aria-labelledby="stay-collection-title"><div className="stay-collection-heading"><div><p className="dash-kicker">THE ISLAND COLLECTION</p><h2 id="stay-collection-title">Discover Saint Martin’s stays</h2><p>All vendor-listed resorts and places to stay, in one place. Explore their services and the view before you visit.</p></div><Icon name="camera" size={44} /></div>{properties.length ? <div className="stay-property-grid">{properties.map(property => <PropertyCard key={property._id} property={property} />)}</div> : empty(true)}</section>
      <section className="stay-guide" aria-labelledby="stay-guide-title">
        <p className="dash-kicker">A QUICK VISITOR GUIDE</p>
        <h2 id="stay-guide-title">Your island stay, in three steps.</h2>
        <ol className="stay-guide-grid">
          <li className="stay-guide-card">
            <div className="stay-guide-symbol" aria-hidden="true"><Icon name="hotel" size={58} /><span><Icon name="explore" size={24} /></span></div>
            <h3>Discover</h3><p>Pick your stay.<br />Explore rooms, services & views.</p>
          </li>
          <li className="stay-guide-card">
            <div className="stay-guide-symbol" aria-hidden="true"><Icon name="ticket" size={58} /><span><Icon name="check" size={24} /></span></div>
            <h3>Confirm</h3><p>Agree with your host.<br />Dates, guests, price & included services.</p>
          </li>
          <li className="stay-guide-card">
            <div className="stay-guide-symbol" aria-hidden="true"><Icon name="luggage" size={58} /><span><Icon name="sunset" size={24} /></span></div>
            <h3>Settle in</h3><p>Bring your confirmation.<br />Your host welcomes you and provides your stay.</p>
          </li>
        </ol>
        <p className="stay-guide-note"><Icon name="notice" size={18} />Confirm cancellation terms and check-in details with your host. Send a booking request and wait for your host’s confirmation before making plans.</p>
      </section>
    </main>
  </>
}
