import { ServiceBooking } from './ServiceBooking'
import { listingPhotoUrls } from '../../shared/listing-photos'
import { ListingLocation } from './ListingLocation'
import { useEffect, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { rideCategories } from '../../shared/ride-categories'
import { request } from '../../shared/request'

const hiddenClientRideCategories = new Set(['rickshaw-van', 'easy-bike'])
export const clientRideCategories = rideCategories.filter(type => !hiddenClientRideCategories.has(type.id))

export function RideArt() {
  return <div className="stay-art" aria-hidden="true"><span className="stay-art-sun"><Icon name="bike" size={38} /></span><span className="stay-art-main"><Icon name="cycle" size={88} /></span><span className="stay-art-cottage"><Icon name="scooty" size={42} /></span><span className="stay-art-palm"><Icon name="van" size={42} /></span><span className="stay-art-waves"><Icon name="easy" size={34} /></span></div>
}

function RideCard({ property }) {
  const photos = listingPhotoUrls(property)
  return <article className="stay-property">
    {photos.length ? <img className="stay-cover" src={photos[0]} alt={`${property.name} — owner photo`} loading="lazy" /> : <div className="stay-cover stay-no-photo"><Icon name="cycle" size={36} /><span>Photos coming soon</span></div>}
    <div className="stay-property-body"><p className="dash-kicker">{rideCategories.find(type => type.id === property.rideCategory)?.title}</p><h3>{property.name}</h3>{property.location && <p>{property.location}</p>}
      <details><summary>View rides, services & pickup</summary><p>{property.description}</p><ListingLocation property={property} pickup />{property.services?.length > 0 && <div className="food-menu"><h4>Available ride services</h4><ul>{property.services.map(item => <li key={item._id}><span>{item.name}</span><strong>{new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 2 }).format(item.price)}</strong></li>)}</ul></div>}{photos.length > 0 && <div className="stay-photo-gallery">{photos.map((photo, index) => <a href={photo} key={photo} target="_blank" rel="noreferrer"><img src={photo} alt={`${property.name} — ride and pickup photo ${index + 1}`} loading="lazy" /></a>)}</div>}<p className="stay-property-note">Details, service prices and photographs are provided by the owner. Confirm the hire duration, fare, pickup time and permitted route before travelling.</p></details>
      <ServiceBooking property={property} type="ride"/>
    </div>
  </article>
}

export function RideContent() {
  const [properties, setProperties] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setStatus('loading')
    request('businesses?view=rides').then(data => {
      if (active) { setProperties(data.businesses); setStatus('ready') }
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false }
  }, [attempt])
  const visibleProperties = properties.filter(property => !hiddenClientRideCategories.has(property.rideCategory))
  const empty = (gallery = false) => <div className="stay-empty"><Icon name={gallery ? 'camera' : 'ride'} size={30} /><div><h3>{status === 'loading' ? 'Checking island rides…' : status === 'error' ? 'Listings are temporarily unavailable' : gallery ? 'The island collection is on its way' : 'No rides listed yet'}</h3><p>{status === 'error' ? 'Please try again shortly to see vendor listings.' : status === 'loading' ? 'Looking for ride services shared by island owners.' : gallery ? 'Once owners add their rides, discover their vehicles, services and pickup points here.' : 'Rides will appear here when owners add a listing in this category and it is approved.'}</p></div></div>
  return <>
    <main className="stay-content ride-content">
      <div className="stay-intro"><p className="dash-kicker">FIND YOUR ISLAND RIDE</p><h2>Your next stop, your way.</h2><p>Explore local rides and rentals. Compare the options and find where to meet your owner.</p></div>
      {status === 'error' && <div className="stay-load-error" role="alert">We couldn’t load the ride collection. <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>}
      {clientRideCategories.map(type => {
        const matches = visibleProperties.filter(property => property.rideCategory === type.id)
        return <section className="stay-category" key={type.id} aria-labelledby={`ride-${type.id}`}><header><span className="stay-category-icon"><Icon name={type.icon} size={29} /></span><div><h2 id={`ride-${type.id}`}>{type.title}</h2><p>{type.description}</p></div>{status === 'ready' && <span className="stay-count">{matches.length} {matches.length === 1 ? 'provider' : 'providers'}</span>}</header>{matches.length ? <div className="stay-property-grid">{matches.map(property => <RideCard key={property._id} property={property} />)}</div> : empty()}</section>
      })}
      <section className="stay-collection" aria-labelledby="ride-collection-title"><div className="stay-collection-heading"><div><p className="dash-kicker">THE ISLAND COLLECTION</p><h2 id="ride-collection-title">Discover Saint Martin’s rides</h2><p>All vendor-listed rides and rentals, in one place. Explore their services, vehicle photos and pickup points before you travel.</p></div><Icon name="camera" size={44} /></div>{visibleProperties.length ? <div className="stay-property-grid">{visibleProperties.map(property => <RideCard key={property._id} property={property} />)}</div> : empty(true)}</section>

    </main>
  </>
}
