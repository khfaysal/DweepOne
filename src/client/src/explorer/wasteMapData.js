export const WASTE_CATEGORIES = ['plastic', 'glass', 'metal', 'mixed', 'other']
export const WASTE_STATUSES = ['approved', 'completed']

export function validatePublicWaste(data) {
  if (!Array.isArray(data?.areas) || data.areas.length > 500 || typeof data.densityEligible !== 'boolean') throw new Error('Invalid waste map response')
  for (const area of data.areas) {
    const { longitude, latitude } = area.coordinates || {}
    if (!WASTE_CATEGORIES.includes(area.category) || !WASTE_STATUSES.includes(area.status) ||
        !Number.isSafeInteger(area.count) || area.count < 3 ||
        !Number.isFinite(longitude) || !Number.isFinite(latitude) ||
        longitude < 92.30 || longitude > 92.35 || latitude < 20.56 || latitude > 20.65 ||
        typeof area.accuracy !== 'string' || !area.accuracy.includes('Generalized')) {
      throw new Error('Invalid generalized waste area')
    }
  }
  return data
}

export async function loadPublicWaste({ signal, fetcher = fetch } = {}) {
  const response = await fetcher('/api/waste-map', { signal })
  if (!response.ok) throw new Error('Waste map unavailable')
  return validatePublicWaste(await response.json())
}

export function filterWasteAreas(areas, category, status) {
  return areas.filter(area => (category === 'all' || area.category === category) && (status === 'all' || area.status === status))
}

export function canShowWasteDensity(data, visibleAreas) {
  return data.densityEligible === true && visibleAreas.length >= 5 &&
    visibleAreas.reduce((sum, area) => sum + area.count, 0) >= 30
}
