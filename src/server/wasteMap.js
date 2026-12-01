import { collection } from './database.js'
import { HttpError } from './http.js'

const BOUNDS = { west: 92.30, east: 92.35, south: 20.56, north: 20.65 }
const categories = new Set(['plastic', 'glass', 'metal', 'mixed', 'other'])
const statuses = new Set(['approved', 'completed'])
const cellSize = 0.01 // Approximately one kilometre; public points never use report coordinates.
export const wasteReports = () => collection('wasteReports', [
  { key: { status: 1, publicMapConsent: 1, 'review.status': 1 } },
  { key: { geometry: '2dsphere' } },
])

export function permitPreciseWaste(user) {
  // No collector role or assignment model exists yet. Keep precise access owner-only.
  if (user?.role !== 'super_admin' || user.access !== 'owner') throw new HttpError(403, 'Waste map review permission required.')
}

function safeReport(report) {
  const pair = report.geometry?.type === 'Point' && report.geometry.coordinates
  return report.publicMapConsent === true && report.review?.status === 'approved' &&
    /^\d{4}-\d{2}-\d{2}$/.test(report.review.reviewedAt || '') &&
    statuses.has(report.status) && categories.has(report.category) &&
    Array.isArray(pair) && pair.length === 2 && pair.every(Number.isFinite) &&
    pair[0] >= BOUNDS.west && pair[0] <= BOUNDS.east && pair[1] >= BOUNDS.south && pair[1] <= BOUNDS.north
}

export function publicWasteGroups(reports) {
  const groups = new Map()
  for (const report of reports) {
    if (!safeReport(report)) continue
    const [lon, lat] = report.geometry.coordinates
    const x = Math.min(4, Math.floor((lon - BOUNDS.west) / cellSize))
    const y = Math.min(8, Math.floor((lat - BOUNDS.south) / cellSize))
    const key = `${x}:${y}:${report.category}:${report.status}`
    groups.set(key, (groups.get(key) || 0) + 1)
  }
  // Suppress sparse groups so a public marker cannot point to one person's report.
  const areas = [...groups].filter(([, count]) => count >= 3).map(([key, count]) => {
    const [x, y, category, status] = key.split(':')
    return { id: key, category, status, count,
      coordinates: { longitude: +(BOUNDS.west + (+x + 0.5) * cellSize).toFixed(3),
        latitude: +(BOUNDS.south + (+y + 0.5) * cellSize).toFixed(3) },
      accuracy: 'Generalized area, approximately 1 km grid; not a report location.' }
  })
  const eligibleCount = areas.reduce((sum, area) => sum + area.count, 0)
  return { areas, densityEligible: eligibleCount >= 30 && areas.length >= 5,
    privacy: 'Only consented, approved groups of at least three reports are shown in generalized areas.' }
}

export async function publicWasteMap(table = null) {
  table ||= await wasteReports()
  const reports = await table.find({ publicMapConsent: true, status: { $in: ['approved', 'completed'] }, 'review.status': 'approved' },
    { projection: { geometry: 1, category: 1, status: 1, publicMapConsent: 1, review: 1 } }).limit(5001).toArray()
  const result = publicWasteGroups(reports.slice(0, 5000))
  return { ...result, truncated: reports.length > 5000, workflowStatus: 'pending' }
}

export async function preciseWasteMap(user, table = null) {
  permitPreciseWaste(user)
  table ||= await wasteReports()
  const reports = await table.find({ status: { $in: ['pending', 'approved', 'completed'] } },
    { projection: { geometry: 1, category: 1, status: 1, review: 1, createdAt: 1 } })
    .sort({ _id: -1 }).limit(100).toArray()
  return { reports }
}
