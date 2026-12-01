import { validateLocation } from '../explorer/locationData.js'

const CONTACT_KEY = 'dweep:sos:contacts:v1'
const FACILITY_KEY = 'dweep:sos:facilities:v1'

function date(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(value + 'T00:00:00Z')
  return Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === value
}
export function validateContacts(data) {
  if (data?.version !== 1 || !date(data.verifiedAt) || !Array.isArray(data.contacts) || data.contacts.length > 30) throw new Error('Invalid SOS directory')
  const ids = new Set()
  for (const item of data.contacts) {
    if (typeof item.id !== 'string' || !item.id || ids.has(item.id) || !item.name || !/^\d{3,5}$/.test(item.phone) || !item.details || !item.source?.label) throw new Error('Invalid SOS contact')
    const url = new URL(item.source.url)
    if (url.protocol !== 'https:') throw new Error('Invalid SOS source')
    ids.add(item.id)
  }
  return data
}

export function validateFacilityList(items) {
  if (!Array.isArray(items) || items.length > 100) throw new Error('Invalid emergency place response')
  return items.filter(item => item.category === 'emergency').map(item => {
    const location = validateLocation(item)
    if (location.verification.status !== 'verified') throw new Error('Unreviewed emergency facility')
    return location
  })
}
export function validateFacilities(data) { return validateFacilityList(data?.locations) }

function readCache(storage, key, validate) {
  try {
    const item = JSON.parse(storage?.getItem(key) || 'null')
    return item && date(item.cachedAt?.slice(0, 10)) ? { ...item, data: validate(item.data) } : null
  } catch { return null }
}
function writeCache(storage, key, data, now) {
  try { storage?.setItem(key, JSON.stringify({ data, cachedAt: now })) } catch { /* storage may be disabled */ }
}

export async function loadSOS({ baseUrl = '/', fetcher = fetch, storage, now = new Date().toISOString(), offline = globalThis.navigator?.onLine === false } = {}) {
  if (storage === undefined) { try { storage = globalThis.localStorage } catch { storage = null } }
  const savedContacts = readCache(storage, CONTACT_KEY, validateContacts)
  const savedFacilities = readCache(storage, FACILITY_KEY, validateFacilityList)
  const [contactResult, facilityResult] = await Promise.allSettled([
    (offline && savedContacts ? Promise.reject(new Error('Offline contacts')) : fetcher(`${baseUrl}sos/directory.json`)).then(async response => {
      if (!response.ok) throw new Error('SOS contacts unavailable')
      return validateContacts(await response.json())
    }),
    (offline && savedFacilities ? Promise.reject(new Error('Offline facilities')) : fetcher('/api/places')).then(async response => {
      if (!response.ok) throw new Error('Emergency facilities unavailable')
      return validateFacilities(await response.json())
    }),
  ])
  const contacts = contactResult.status === 'fulfilled' ? { data: contactResult.value, cachedAt: now } : savedContacts
  const facilities = facilityResult.status === 'fulfilled' ? { data: facilityResult.value, cachedAt: now } : savedFacilities
  if (contactResult.status === 'fulfilled') writeCache(storage, CONTACT_KEY, contacts.data, now)
  if (facilityResult.status === 'fulfilled') writeCache(storage, FACILITY_KEY, facilities.data, now)
  if (!contacts && !facilities) throw new Error('No verified SOS information has been cached on this device.')
  return { contacts: contacts?.data.contacts || [], verifiedAt: contacts?.data.verifiedAt || null,
    contactCachedAt: contacts?.cachedAt || null, facilities: facilities?.data || [],
    facilityCachedAt: facilities?.cachedAt || null,
    contactsOffline: contactResult.status !== 'fulfilled', facilitiesOffline: facilityResult.status !== 'fulfilled' }
}

export async function cacheSOSAppShell() {
  if (!('serviceWorker' in navigator)) return
  try {
    const registration = await navigator.serviceWorker.register('/sos-offline-sw.js')
    await navigator.serviceWorker.ready
    const assets = performance.getEntriesByType('resource').map(entry => new URL(entry.name))
      .filter(url => url.origin === location.origin && /^\/assets\/.*\.(js|css)$/.test(url.pathname))
      .map(url => url.pathname)
    registration.active?.postMessage({ type: 'CACHE_SOS_SHELL', urls: ['/', '/sos/directory.json', ...new Set(assets)] })
  } catch { /* cached contacts still work while this page remains open */ }
}
