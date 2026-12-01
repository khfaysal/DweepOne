export const profileFields = [
  ['name', 'Business name', 120, true],
  ['ownerName', 'Owner / representative name', 100, true],
  ['contact', 'Business phone / contact', 150, true],
  ['email', 'Business email', 254, true],
  ['location', 'Business address / service area', 200, true],
  ['description', 'Business overview and services offered', 1500, true],
  ['hours', 'Operating hours', 300, false],
  ['facilities', 'Facilities and amenities', 1500, false],
  ['policies', 'Booking, cancellation and service policies', 1500, false],
  ['website', 'Website or social page', 500, false],
  ['license', 'Trade licence / registration number', 150, false],
]
export const profileComplete = profile => !!profile && ['hotel', 'restaurant', 'other'].includes(profile.category) &&
  profileFields.filter(([, , , required]) => required).every(([key]) => typeof profile[key] === 'string' && !!profile[key].trim())

export const businessTypes = {
  stay: { label: 'Stay', category: 'hotel', line: 'A little comfort, a little closer to the sea.', icons: ['hotel', 'cottage', 'sunset'] },
  restaurant: { label: 'Restaurant', category: 'restaurant', line: 'Fresh island flavours, served with care.', icons: ['restaurant', 'fish', 'cafe'] },
  riding: { label: 'Rides & rentals', category: 'other', line: 'Rent a ride. Explore the island your way.', icons: ['cycle', 'bike', 'scooty'] },
  sea: { label: 'Sea experience', category: 'other', line: 'Where the shore ends, adventure begins.', icons: ['boat', 'scuba', 'water'] },
  searoute: { label: 'SeaRoute', category: 'other', line: 'Connect the mainland and the island.', icons: ['ship', 'ticket', 'luggage'] },
  other: { label: 'Other services', category: 'other', line: 'Making every island moment count.', icons: ['island', 'guide', 'camera'] },
}
export const profileBusinessType = profile => Object.hasOwn(businessTypes, profile?.businessType || '') ? profile.businessType :
  profile?.category === 'hotel' ? 'stay' : profile?.category === 'restaurant' ? 'restaurant' : 'other'
