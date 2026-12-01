export function validMapLocation(location) {
  return !!location && Number.isFinite(location.latitude) && Number.isFinite(location.longitude) &&
    Math.abs(location.latitude) <= 90 && Math.abs(location.longitude) <= 180
}

export function googleMapsDirections(location) {
  if (!validMapLocation(location)) return null
  const params = new URLSearchParams({ api: '1', destination: `${location.latitude},${location.longitude}` })
  // Google Maps uses the visitor's location when available, or asks for a start point.
  return `https://www.google.com/maps/dir/?${params}`
}
