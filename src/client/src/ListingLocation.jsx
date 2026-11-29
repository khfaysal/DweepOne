import { Icon } from '../../shared/Brand'
import { googleMapsDirections } from '../../shared/map-location'

export function ListingLocation({ property, pickup = false, meeting = false, boarding = false }) {
  const directions = googleMapsDirections(property.mapLocation)
  return <div className="listing-location">
    <h4><Icon name="explore" size={20} /> {boarding ? 'Find the boarding or service point' : meeting ? 'Find the meeting point' : pickup ? 'Find the pickup point' : 'Find this place'}</h4>
    {directions ? <>
      <a href={directions} target="_blank" rel="noreferrer" aria-label={`Locate ${property.name} on Google Maps`}><Icon name="island" size={20} /> {boarding ? 'Locate service point on Google Maps' : meeting ? 'Locate meeting point on Google Maps' : pickup ? 'Locate pickup on Google Maps' : 'Locate on Google Maps'}</a>
      <p>Get directions and route distance to the vendor’s saved pin. Use your current location or choose a starting point in Maps.</p>
    </> : <p>The vendor hasn’t added an exact map pin yet.</p>}
  </div>
}
