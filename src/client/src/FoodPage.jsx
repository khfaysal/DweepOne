import { ServiceBooking } from './ServiceBooking'
import { ServiceListingHeading } from '../../shared/ServiceListingHeading'
import RestaurantReservations from './RestaurantReservations'
import { listingPhotoUrls } from '../../shared/listing-photos'
import { ListingLocation } from './ListingLocation'
import { useEffect, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { foodCategories, foodSections, foodCategoryKey, foodCategoryTitle, foodListingTitle } from '../../shared/food-categories'
import { request } from '../../shared/request'

const hiddenClientFoodCategories = new Set(['biryani', 'regular-meal', 'restaurant'])
export const clientFoodCategories = foodCategories.filter(category => !hiddenClientFoodCategories.has(category.id))

export function FoodArt() {
  return <div className="stay-art" aria-hidden="true"><span className="stay-art-sun"><Icon name="meal" size={38} /></span><span className="stay-art-main"><Icon name="restaurant" size={88} /></span><span className="stay-art-cottage"><Icon name="cafe" size={42} /></span><span className="stay-art-palm"><Icon name="fish" size={42} /></span><span className="stay-art-waves"><Icon name="coconut" size={34} /></span></div>
}

function FoodCard({ property }) {
  const photos = listingPhotoUrls(property)
  return <article className="stay-property">
    {photos.length ? <img className="stay-cover" src={photos[0]} alt={`${foodListingTitle(property)} — owner photo`} loading="lazy" /> : <div className="stay-cover stay-no-photo"><Icon name="restaurant" size={36} /><span>Photos coming soon</span></div>}
    <div className="stay-property-body"><p className="dash-kicker">{foodCategoryTitle(property)}</p><ServiceListingHeading listing={property}/>{property.location && <p>{property.location}</p>}
      <details><summary>View food, menu & photos</summary><p>{property.description}</p><ListingLocation property={property} />{property.menu?.length > 0 && <div className="food-menu"><h4>Available menu</h4><ul>{property.menu.map(item => <li key={item._id}><span>{item.name}</span><strong>{new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 2 }).format(item.price)}</strong></li>)}</ul></div>}{photos.length > 0 && <div className="stay-photo-gallery">{photos.map((photo, index) => <a href={photo} key={photo} target="_blank" rel="noreferrer"><img src={photo} alt={`${foodListingTitle(property)} — food and venue photo ${index + 1}`} loading="lazy" /></a>)}</div>}<p className="stay-property-note">Details, menu prices and photographs are provided by the vendor. Confirm opening hours, availability and your final total before ordering.</p></details>
      <ServiceBooking property={property} type="food"/>
    </div>
  </article>
}

export function FoodContent() {
  const [properties, setProperties] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setStatus('loading')
    request('businesses?view=food').then(data => {
      if (active) { setProperties(data.businesses); setStatus('ready') }
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false }
  }, [attempt])
  const visibleProperties = properties.filter(property => !hiddenClientFoodCategories.has(property.foodCategory))
  const sections = foodSections(visibleProperties).filter(type => !hiddenClientFoodCategories.has(type.id))
  const empty = (gallery = false) => <div className="stay-empty"><Icon name={gallery ? 'camera' : 'food'} size={30} /><div><h3>{status === 'loading' ? 'Checking island food spots…' : status === 'error' ? 'Listings are temporarily unavailable' : gallery ? 'The island collection is on its way' : 'No food spots listed yet'}</h3><p>{status === 'error' ? 'Please try again shortly to see vendor listings.' : status === 'loading' ? 'Looking for food and drinks shared by island vendors.' : gallery ? 'Once vendors add their food spots, discover their dishes, menus and spaces here.' : 'Food spots will appear here when vendors add a listing in this category and it is approved.'}</p></div></div>
  return <>
    <main className="stay-content food-content">
      <div className="stay-intro"><p className="dash-kicker">FIND YOUR ISLAND FLAVOUR</p><h2>A little taste of island life.</h2><p>From fresh seafood to a cup of tea, discover food and drinks shared by local vendors.</p></div>
      {status === 'error' && <div className="stay-load-error" role="alert">We couldn’t load the food collection. <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>}
      {sections.map(type => {
        const matches = visibleProperties.filter(property => foodCategoryKey(property) === type.id)
        return <section className="stay-category" key={type.id} aria-labelledby={`food-${type.id}`}><header><span className="stay-category-icon"><Icon name={type.icon} size={29} /></span><div><h2 id={`food-${type.id}`}>{type.title}</h2><p>{type.description}</p></div>{status === 'ready' && <span className="stay-count">{matches.length} {matches.length === 1 ? 'dish / listing' : 'dishes / listings'}</span>}</header>{matches.length ? <div className="stay-property-grid">{matches.map(property => <FoodCard key={property._id} property={property} />)}</div> : empty()}</section>
      })}
      <section className="stay-collection" aria-labelledby="food-collection-title"><div className="stay-collection-heading"><div><p className="dash-kicker">THE ISLAND COLLECTION</p><h2 id="food-collection-title">Discover Saint Martin’s dishes</h2><p>Explore dishes and drinks from island restaurants. Find the kitchen behind each menu item, with photos and directions.</p></div><Icon name="camera" size={44} /></div>{visibleProperties.length ? <div className="stay-property-grid">{visibleProperties.map(property => <FoodCard key={property._id} property={property} />)}</div> : empty(true)}</section>

      <RestaurantReservations />
    </main>
  </>
}
