// Shared by the location repository, filters, result cards, legend and map markers.
export const LOCATION_CATEGORIES = Object.freeze([
  { id: 'hotels', label: 'Hotels', shortLabel: 'Hotels', singular: 'Hotel', icon: 'hotel', color: '#d4b7e7' },
  { id: 'resorts', label: 'Resorts', shortLabel: 'Resorts', singular: 'Resort', icon: 'cottage', color: '#dab9a2' },
  { id: 'lodging', label: 'Other stays', shortLabel: 'Guest stays', singular: 'Guest stay', icon: 'guest', color: '#c4b8e9' },
  { id: 'restaurants', label: 'Restaurants', shortLabel: 'Food', singular: 'Restaurant', icon: 'restaurant', color: '#f3b396' },
  { id: 'beaches', label: 'Beaches', shortLabel: 'Beaches', singular: 'Beach', icon: 'island', color: '#f4cb78' },
  { id: 'attractions', label: 'Tourist attractions', shortLabel: 'Explore', singular: 'Attraction', icon: 'explore', color: '#b5dfb5' },
  { id: 'ferries', label: 'Ferry terminals', shortLabel: 'Ferries', singular: 'Ferry terminal', icon: 'ship', color: '#9edbf0' },
  { id: 'scuba', label: 'Scuba diving experiences', shortLabel: 'Diving', singular: 'Diving experience', icon: 'scuba', color: '#83d6d7' },
  { id: 'rentals', label: 'Rental services', shortLabel: 'Rentals', singular: 'Rental service', icon: 'cycle', color: '#d6d99a' },
  { id: 'emergency', label: 'SOS and emergency facilities', shortLabel: 'SOS', singular: 'Emergency facility', icon: 'sos', color: '#f4a4ae' },
  { id: 'plasticloop', label: 'PlasticLoop reports', shortLabel: 'PlasticLoop', singular: 'PlasticLoop report', icon: 'recycle', color: '#99d5b8' },
])
export const CATEGORY_BY_ID = Object.fromEntries(LOCATION_CATEGORIES.map(category => [category.id, category]))
