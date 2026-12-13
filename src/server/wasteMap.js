import { collection } from './database.js'
import { HttpError, textField } from './http.js'
import { ObjectId } from 'mongodb'
import { randomUUID } from 'node:crypto'
import { accounts } from './account-storage.js'
import { destroyWasteReportAsset, uploadAsset } from './images.js'
import { imageBytes } from './plasticloop-history.js'
import { currentLocationLink, parseGoogleMapsLink, validWasteCoordinates } from '../shared/waste-location.js'

const BOUNDS = { west: 92.30, east: 92.35, south: 20.56, north: 20.65 }
const categories = new Set(['plastic', 'glass', 'metal', 'mixed', 'other'])
const statuses = new Set(['approved', 'in_progress', 'completed'])
const cellSize = 0.01 // Approximately one kilometre; public points never use report coordinates.
export const wasteReports = () => collection('wasteReports', [
  { key: { status: 1, publicMapConsent: 1, 'review.status': 1 } },
  { key: { geometry: '2dsphere' } },
  { key: { assignedCollectorId: 1, createdAt: -1 } },
  { key: { reporterId: 1, createdAt: -1 } },
])

export function permitPreciseWaste(user) {
  if (user?.role !== 'super_admin' || !['owner', 'collector'].includes(user.access)) throw new HttpError(403, 'Waste map review permission required.')
}

export function wasteLocationInput(input) {
  const gps = input?.currentLocation
  const validGps = gps && validWasteCoordinates(gps.latitude, gps.longitude) &&
    Number.isFinite(gps.accuracy) && gps.accuracy >= 0 && gps.accuracy <= 100000
  const linked = input?.googleMapsUrl ? parseGoogleMapsLink(input.googleMapsUrl) : null
  if (input?.googleMapsUrl && !linked) throw new HttpError(400, 'Enter a supported Google Maps location link.')
  if (gps && !validGps) throw new HttpError(400, 'Capture a valid current location and accuracy.')
  if (!validGps && !linked) throw new HttpError(400, 'Capture your location or enter a Google Maps link.')
  const coordinates = validGps ? { latitude: gps.latitude, longitude: gps.longitude } : linked.coordinates
  return {
    locationSource: validGps ? 'current_location' : 'google_maps_link',
    googleMapsUrl: validGps ? currentLocationLink(gps.latitude, gps.longitude) : linked.url,
    ...(validGps ? { accuracyMetres: gps.accuracy } : {}),
    ...(coordinates ? { geometry: { type: 'Point', coordinates: [coordinates.longitude, coordinates.latitude] } } : {}),
  }
}

export async function submitWasteReport(input, user, table = null) {
  if (user?.role !== 'customer' || !ObjectId.isValid(user.id)) throw new HttpError(403, 'A customer account is required to report waste.')
  if (!categories.has(input?.category)) throw new HttpError(400, 'Choose a waste category.')
  const reporterName = textField(user.name, 'account name', 100)
  const reporterEmail = textField(user.email, 'account email', 254).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail)) throw new HttpError(400, 'Add a valid contact email to your account before reporting waste.')
  const description = input.description == null ? '' : input.description
  if (typeof description !== 'string' || description.trim().length > 1000) throw new HttpError(400, 'Keep the description within 1,000 characters.')
  const location = wasteLocationInput(input)
  const createdAt = new Date()
  const record = { ...location, category: input.category, reporterId: user.id, reporterName,
    reporterContact: reporterEmail, reporterEmail, description: description.trim(), photos: [], status: 'pending',
    publicMapConsent: input.publicMapConsent === true && !!location.geometry,
    review: { status: 'pending' }, createdAt, revision: 0,
    statusHistory: [{ status: 'pending', at: createdAt, actorId: user.id }] }
  table ||= await wasteReports()
  const result = await table.insertOne(record)
  return { id: result.insertedId.toString(), status: record.status, reportedAt: record.createdAt.toISOString() }
}

export async function addWasteReportPhoto(user, input, table = null, media = null) {
  if (user?.role !== 'customer' || !ObjectId.isValid(user.id)) throw new HttpError(403, 'A customer account is required to add photos.')
  if (!ObjectId.isValid(input?.reportId)) throw new HttpError(400, 'Choose a valid waste report.')
  const reportId = new ObjectId(input.reportId)
  table ||= await wasteReports()
  const filter = { _id: reportId, reporterId: user.id, status: 'pending' }
  const report = await table.findOne(filter, { projection: { _id: 1, photos: 1 } })
  if (!report) throw new HttpError(404, 'Your pending waste report was not found.')
  if ((report.photos?.length || 0) >= 3) throw new HttpError(409, 'A waste report can have at most three photos.')
  const { bytes, format } = imageBytes(input?.data)
  const publicId = `dweep/plasticloop/reports/${reportId}/${randomUUID()}`
  const asset = await (media?.upload || uploadAsset)(bytes, format, 'Waste report photo', publicId, `dweep/plasticloop/reports/${reportId}`)
  try {
    const result = await table.updateOne({ ...filter, $expr: { $lt: [{ $size: { $ifNull: ['$photos', []] } }, 3] } },
      { $push: { photos: { cloudinaryPublicId: asset.cloudinaryPublicId, url: asset.url, width: asset.width, height: asset.height } } })
    if (!result.matchedCount) throw new HttpError(409, 'This report changed or already has three photos.')
  } catch (error) {
    try { await (media?.cleanup || destroyWasteReportAsset)(asset.cloudinaryPublicId) }
    catch { console.error('Waste report photo cleanup failed', { provider: 'cloudinary' }) }
    throw error
  }
  return { saved: true }
}

export async function listMyWasteReports(user, before, table = null) {
  if (user?.role !== 'customer' || !ObjectId.isValid(user.id)) throw new HttpError(403, 'A customer account is required to view reports.')
  const filter = { reporterId: user.id }
  if (before !== undefined) {
    if (typeof before !== 'string' || !ObjectId.isValid(before)) throw new HttpError(400, 'Invalid report page.')
    filter._id = { $lt: new ObjectId(before) }
  }
  table ||= await wasteReports()
  const pageSize = 20
  const rows = await table.find(filter, { projection: {
    category: 1, description: 1, googleMapsUrl: 1, geometry: 1, locationSource: 1, accuracyMetres: 1,
    status: 1, createdAt: 1, statusChangedAt: 1, cleanedAt: 1, remarks: 1,
    'statusHistory.status': 1, 'statusHistory.at': 1, 'statusHistory.remarks': 1,
    'photos.url': 1, 'cleanupPhotos.url': 1,
  } }).sort({ _id: -1 }).limit(pageSize + 1).toArray()
  const reports = rows.slice(0, pageSize)
  return { reports, next: rows.length > pageSize ? reports.at(-1)._id.toString() : null }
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
    const key = `${x}:${y}:${report.category}:${report.status === 'in_progress' ? 'approved' : report.status}`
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
  const reports = await table.find({ publicMapConsent: true, status: { $in: ['approved', 'in_progress', 'completed'] }, 'review.status': 'approved' },
    { projection: { geometry: 1, category: 1, status: 1, publicMapConsent: 1, review: 1 } }).limit(5001).toArray()
  const result = publicWasteGroups(reports.slice(0, 5000))
  return { ...result, truncated: reports.length > 5000, workflowStatus: 'pending' }
}

export async function preciseWasteMap(user, table = null) {
  permitPreciseWaste(user)
  table ||= await wasteReports()
  const filter = { status: { $in: ['pending', 'approved', 'in_progress', 'completed', 'rejected'] },
    ...(user.access === 'collector' ? { assignedCollectorId: user.id } : {}) }
  const reports = await table.find(filter,
    { projection: { geometry: 1, googleMapsUrl: 1, accuracyMetres: 1, locationSource: 1,
      reporterName: 1, reporterContact: 1, reporterEmail: 1, description: 1, photos: 1, assignedCollectorId: 1,
      category: 1, status: 1, review: 1, publicMapConsent: 1, createdAt: 1, cleanupPhotos: 1, remarks: 1,
      revision: 1, statusHistory: 1, updatedAt: 1, statusChangedAt: 1, cleanedAt: 1, confirmedBy: 1 } })
    .sort({ _id: -1 }).limit(100).toArray()
  return { reports }
}

export async function assignWasteCollector(user, input, table = null) {
  if (user?.role !== 'super_admin' || user.access !== 'owner') throw new HttpError(403, 'Owner access required.')
  if (!ObjectId.isValid(input?.reportId) || typeof input?.collectorId !== 'string' || !ObjectId.isValid(input.collectorId)) {
    throw new HttpError(400, 'Choose a valid report and collector.')
  }
  const collector = await (await accounts('super_admin')).findOne({ _id: new ObjectId(input.collectorId), access: 'collector', disabled: { $ne: true } })
  if (!collector) throw new HttpError(400, 'Choose an active collector account.')
  table ||= await wasteReports()
  const result = await table.updateOne({ _id: new ObjectId(input.reportId) }, { $set: { assignedCollectorId: input.collectorId } })
  if (!result.matchedCount) throw new HttpError(404, 'Waste report not found.')
  return { saved: true }
}

export async function wasteCollectors(user) {
  if (user?.role !== 'super_admin' || user.access !== 'owner') throw new HttpError(403, 'Owner access required.')
  const rows = await (await accounts('super_admin')).find({ access: 'collector', disabled: { $ne: true } },
    { projection: { name: 1 } }).sort({ name: 1 }).toArray()
  return { collectors: rows.map(row => ({ id: row._id.toString(), name: row.name })) }
}

export async function approveWasteReport(user, input, table = null) {
  if (user?.role !== 'super_admin' || user.access !== 'owner') throw new HttpError(403, 'Owner access required.')
  if (typeof input?.reportId !== 'string' || !/^[a-f0-9]{24}$/i.test(input.reportId)) throw new HttpError(400, 'Choose a valid report.')
  table ||= await wasteReports()
  const report = await table.findOne({ _id: new ObjectId(input.reportId), status: { $in: ['pending', 'approved', 'in_progress', 'completed'] } })
  if (!report) throw new HttpError(404, 'Eligible report not found.')
  const pair = report.geometry?.coordinates
  if (!report.publicMapConsent || !categories.has(report.category) || !Array.isArray(pair) || pair.length !== 2 ||
      !validWasteCoordinates(pair[1], pair[0]) || pair[0] < BOUNDS.west || pair[0] > BOUNDS.east ||
      pair[1] < BOUNDS.south || pair[1] > BOUNDS.north) {
    throw new HttpError(400, 'Only consented island reports with coordinates can be published.')
  }
  const now = new Date()
  const result = await table.updateOne({ _id: report._id, status: report.status, revision: report.revision === undefined ? { $exists: false } : report.revision }, { $set: {
    ...(report.status === 'pending' ? { status: 'approved', statusChangedAt: now } : {}),
    updatedAt: now, review: { status: 'approved', reviewedAt: now.toISOString().slice(0, 10), reviewerId: user.id },
  }, $inc: { revision: 1 }, ...(report.status === 'pending' ? { $push: { statusHistory: { from: 'pending', status: 'approved', at: now, actorId: user.id, remarks: 'Approved for public area map.' } } } : {}) })
  if (!result.matchedCount) throw new HttpError(409, 'Report changed. Refresh and retry.')
  return { saved: true }
}
