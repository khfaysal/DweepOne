import { listingPhotoUrls } from '../../shared/listing-photos'
import { ListingLocation } from './ListingLocation'
import { useEffect, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { seaRouteCategories } from '../../shared/searoute-categories'
import { request } from '../../shared/request'

export function SeaRouteArt() {
  return <div className="stay-art" aria-hidden="true"><span className="stay-art-sun"><Icon name="ticket" size={38} /></span><span className="stay-art-main"><Icon name="ship" size={88} /></span><span className="stay-art-cottage"><Icon name="luggage" size={42} /></span><span className="stay-art-palm"><Icon name="island" size={42} /></span><span className="stay-art-waves"><Icon name="water" size={34} /></span></div>
}

function SeaRouteCard({ property }) {
  const photos = listingPhotoUrls(property)
  return <article className="stay-property">
    {photos.length ? <img className="stay-cover" src={photos[0]} alt={`${property.name} — owner photo`} loading="lazy" /> : <div className="stay-cover stay-no-photo"><Icon name="ship" size={36} /><span>Photos coming soon</span></div>}
    <div className="stay-property-body"><p className="dash-kicker">{seaRouteCategories.find(type => type.id === property.seaRouteCategory)?.title}</p><h3>{property.name}</h3>{property.location && <p>{property.location}</p>}
      <details><summary>View services & boarding point</summary><p>{property.description}</p><ListingLocation property={property} boarding />{property.services?.length > 0 && <div className="food-menu"><h4>Available travel services</h4><ul>{property.services.map(item => <li key={item._id}><span>{item.name}</span><strong>{new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 2 }).format(item.price)}</strong></li>)}</ul></div>}{photos.length > 0 && <div className="stay-photo-gallery">{photos.map((photo, index) => <a href={photo} key={photo} target="_blank" rel="noreferrer"><img src={photo} alt={`${property.name} — travel service photo ${index + 1}`} loading="lazy" /></a>)}</div>}<p className="stay-property-note">Details, prices and photographs are provided by the vendor. Confirm the route, sailing date, departure time, boarding point and cancellation terms before arranging travel.</p></details>
    </div>
  </article>
}

export function SeaRouteContent() {
  const [properties, setProperties] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setStatus('loading')
    request('businesses?view=searoute').then(data => {
      if (active) { setProperties(data.businesses); setStatus('ready') }
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false }
  }, [attempt])
  const empty = (gallery = false) => <div className="stay-empty"><Icon name={gallery ? 'camera' : 'ship'} size={30} /><div><h3>{status === 'loading' ? 'Checking SeaRoute services…' : status === 'error' ? 'Listings are temporarily unavailable' : gallery ? 'The island collection is on its way' : 'No travel services listed yet'}</h3><p>{status === 'error' ? 'Please try again shortly to see vendor listings.' : status === 'loading' ? 'Looking for travel services shared by local vendors.' : gallery ? 'Once vendors add their services, explore their travel options, photos and boarding or service points here.' : 'Travel services will appear here when vendors add a listing in this category and it is approved.'}</p></div></div>
  return <>
    <main className="stay-content searoute-content">
      <div className="stay-intro"><p className="dash-kicker">YOUR CONNECTION TO THE ISLAND</p><h2>Your island journey starts here.</h2><p>Explore passenger crossings, ticket assistance and jetty transfers from local vendors.</p></div>
      {status === 'error' && <div className="stay-load-error" role="alert">We couldn’t load the SeaRoute collection. <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>}
      {seaRouteCategories.map(type => {
        const matches = properties.filter(property => property.seaRouteCategory === type.id)
        return <section className="stay-category" key={type.id} aria-labelledby={`searoute-${type.id}`}><header><span className="stay-category-icon"><Icon name={type.icon} size={29} /></span><div><h2 id={`searoute-${type.id}`}>{type.title}</h2><p>{type.description}</p></div>{status === 'ready' && <span className="stay-count">{matches.length} {matches.length === 1 ? 'provider' : 'providers'}</span>}</header>{matches.length ? <div className="stay-property-grid">{matches.map(property => <SeaRouteCard key={property._id} property={property} />)}</div> : empty()}</section>
      })}
      <section className="stay-collection" aria-labelledby="searoute-collection-title"><div className="stay-collection-heading"><div><p className="dash-kicker">THE ISLAND COLLECTION</p><h2 id="searoute-collection-title">Discover Saint Martin’s travel services</h2><p>All vendor-listed crossings and transfer services, in one place. Explore their services, photos and boarding or office locations before you travel.</p></div><Icon name="camera" size={44} /></div>{properties.length ? <div className="stay-property-grid">{properties.map(property => <SeaRouteCard key={property._id} property={property} />)}</div> : empty(true)}</section>

    </main>
  </>
}
