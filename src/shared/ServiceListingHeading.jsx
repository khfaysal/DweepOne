import { foodListingTitle } from './food-categories'
import './service-listing-heading.css'

export function ServiceListingHeading({ listing, level = 'h3', href, id }) {
  const Heading = level
  return <div className="service-listing-heading">
    <Heading className="service-listing-title" id={id}>{href ? <a href={href}>{foodListingTitle(listing)}</a> : foodListingTitle(listing)}</Heading>
    {listing.category === 'restaurant' && listing.dishName && <p className="service-listing-provider">{listing.name}</p>}
  </div>
}
