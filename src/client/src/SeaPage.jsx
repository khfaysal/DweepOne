import { ServiceBooking } from './ServiceBooking'
import { listingPhotoUrls } from '../../shared/listing-photos'
import { ListingLocation } from './ListingLocation'
import { useEffect, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { seaCategories } from '../../shared/sea-categories'
import { request } from '../../shared/request'

const hiddenClientSeaCategories = new Set(['snorkeling', 'certified-scuba'])
export const clientSeaCategories = seaCategories.filter(type => !hiddenClientSeaCategories.has(type.id))

export function SeaArt() {
  return <div className="stay-art" aria-hidden="true"><span className="stay-art-sun"><Icon name="snorkel" size={38} /></span><span className="stay-art-main"><Icon name="scuba" size={88} /></span><span className="stay-art-cottage"><Icon name="boat" size={42} /></span><span className="stay-art-palm"><Icon name="island" size={42} /></span><span className="stay-art-waves"><Icon name="water" size={34} /></span></div>
}

function SeaCard({ property }) {
  const photos = listingPhotoUrls(property)
  return <article className="stay-property">
    {photos.length ? <img className="stay-cover" src={photos[0]} alt={`${property.name} — owner photo`} loading="lazy" /> : <div className="stay-cover stay-no-photo"><Icon name="scuba" size={36} /><span>Photos coming soon</span></div>}
    <div className="stay-property-body"><p className="dash-kicker">{seaCategories.find(type => type.id === property.seaCategory)?.title}</p><h3>{property.name}</h3>{property.location && <p>{property.location}</p>}
      <details><summary>View experience & meeting point</summary><p>{property.description}</p><ListingLocation property={property} meeting />{property.services?.length > 0 && <div className="food-menu"><h4>Available experiences</h4><ul>{property.services.map(item => <li key={item._id}><span>{item.name}</span><strong>{new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 2 }).format(item.price)}</strong></li>)}</ul></div>}{photos.length > 0 && <div className="stay-photo-gallery">{photos.map((photo, index) => <a href={photo} key={photo} target="_blank" rel="noreferrer"><img src={photo} alt={`${property.name} — experience photo ${index + 1}`} loading="lazy" /></a>)}</div>}<p className="stay-property-note">Details, prices and photographs are provided by the operator. Confirm the meeting time, included equipment, participation requirements and sea conditions before your trip.</p></details>
      <ServiceBooking property={property} type="sea"/>
    </div>
  </article>
}

export function SeaContent() {
  const [properties, setProperties] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setStatus('loading')
    request('businesses?view=sea').then(data => {
      if (active) { setProperties(data.businesses); setStatus('ready') }
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false }
  }, [attempt])
  const visibleProperties = properties.filter(property => !hiddenClientSeaCategories.has(property.seaCategory))
  const empty = (gallery = false) => <div className="stay-empty"><Icon name={gallery ? 'camera' : 'water'} size={30} /><div><h3>{status === 'loading' ? 'Checking sea experiences…' : status === 'error' ? 'Listings are temporarily unavailable' : gallery ? 'The island collection is on its way' : 'No experiences listed yet'}</h3><p>{status === 'error' ? 'Please try again shortly to see vendor listings.' : status === 'loading' ? 'Looking for experiences shared by island operators.' : gallery ? 'Once operators add their experiences, discover their activities, photos and meeting points here.' : 'Experiences will appear here when operators add a listing in this category and it is approved.'}</p></div></div>
  return <>
    <main className="stay-content sea-content">
      <div className="stay-intro"><p className="dash-kicker">EXPLORE THE BLUE</p><h2>A new perspective on the island.</h2><p>Discover sea experiences from local operators. Explore their activities and find where your adventure begins.</p></div>
      {status === 'error' && <div className="stay-load-error" role="alert">We couldn’t load the experience collection. <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>}
      {clientSeaCategories.map(type => {
        const matches = visibleProperties.filter(property => property.seaCategory === type.id)
        return <section className="stay-category" key={type.id} aria-labelledby={`sea-${type.id}`}><header><span className="stay-category-icon"><Icon name={type.icon} size={29} /></span><div><h2 id={`sea-${type.id}`}>{type.title}</h2><p>{type.description}</p></div>{status === 'ready' && <span className="stay-count">{matches.length} {matches.length === 1 ? 'operator' : 'operators'}</span>}</header>{matches.length ? <div className="stay-property-grid">{matches.map(property => <SeaCard key={property._id} property={property} />)}</div> : empty()}</section>
      })}
      <section className="stay-collection" aria-labelledby="sea-collection-title"><div className="stay-collection-heading"><div><p className="dash-kicker">THE ISLAND COLLECTION</p><h2 id="sea-collection-title">Discover Saint Martin’s sea experiences</h2><p>All vendor-listed sea experiences, in one place. Explore activities, operator photos and meeting points before you plan your trip.</p></div><Icon name="camera" size={44} /></div>{visibleProperties.length ? <div className="stay-property-grid">{visibleProperties.map(property => <SeaCard key={property._id} property={property} />)}</div> : empty(true)}</section>

    </main>
  </>
}
