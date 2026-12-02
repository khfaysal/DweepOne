import { googleMapsDirections } from './map-location.js'

const pair = String.raw`(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)`

export function validWasteCoordinates(latitude, longitude) {
  return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
}

export function parseGoogleMapsLink(input) {
  if (typeof input !== 'string' || input.length > 2048) return null
  let url
  try { url = new URL(input.trim()) } catch { return null }
  const host = url.hostname.toLowerCase()
  if (url.protocol !== 'https:' || url.username || url.password || ![
    'google.com', 'www.google.com', 'maps.google.com', 'maps.app.goo.gl', 'goo.gl',
  ].includes(host)) return null
  if (host === 'goo.gl' && !/^\/maps\/[^/]+/.test(url.pathname)) return null
  if (host === 'maps.app.goo.gl' && url.pathname.length < 2) return null
  const locationQuery = ['q', 'query', 'll', 'destination', 'cid'].some(key => url.searchParams.has(key))
  if (['google.com', 'www.google.com'].includes(host) && !url.pathname.startsWith('/maps')) return null
  if (!['goo.gl', 'maps.app.goo.gl'].includes(host) &&
    !locationQuery && !/\/maps\/(?:place|search|dir)\/|\/maps\/@/.test(url.pathname)) return null
  let match
  for (const value of [url.searchParams.get('destination'), url.searchParams.get('q'), url.searchParams.get('query'), url.searchParams.get('ll'),
    url.pathname.match(new RegExp('@' + pair))?.[0]?.slice(1), url.href.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)?.slice(1).join(',')]) {
    match = typeof value === 'string' && value.match(new RegExp('^' + pair + '$'))
    if (match) break
  }
  const latitude = match ? Number(match[1]) : null
  const longitude = match ? Number(match[2]) : null
  return { url: url.href, coordinates: validWasteCoordinates(latitude, longitude) ? { latitude, longitude } : null }
}

export function currentLocationLink(latitude, longitude) {
  return googleMapsDirections({ latitude, longitude })
}
