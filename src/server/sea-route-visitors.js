import { collection } from './database.js'
import { HttpError } from './http.js'
import { dhakaDate } from './table-reservations.js'

export const seaRouteDailyCounts = () => collection('seaRouteDailyCounts')
export const seaRouteVisitorScans = () => collection('seaRouteVisitorScans', [
  { key: { date: 1, createdAt: 1 } },
])

export function scanPayload(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'Expected a JSON object.')
  }
  const direction = input.direction === undefined ? 'incoming' : input.direction
  if (!['incoming', 'outgoing'].includes(direction)) {
    throw new HttpError(400, 'Choose an incoming or outgoing direction.')
  }
  let scanId
  if (input.scanId !== undefined) {
    if (typeof input.scanId !== 'string' || !/^[a-zA-Z0-9_-]{8,80}$/.test(input.scanId)) {
      throw new HttpError(400, 'Invalid scan reference.')
    }
    scanId = input.scanId
  }
  return { direction, scanId }
}

export async function getDailyVisitorCount(countsTable, now = Date.now()) {
  const date = dhakaDate(now)
  const doc = await countsTable.findOne({ _id: date })
  return { date, count: doc?.count ?? 0, updatedAt: doc?.updatedAt ?? null }
}

export async function recordVisitorScan(countsTable, scansTable, input, now = Date.now()) {
  const { direction, scanId } = scanPayload(input)
  const date = dhakaDate(now)
  if (direction !== 'incoming') {
    const current = await getDailyVisitorCount(countsTable, now)
    return { ...current, counted: false, duplicate: false, direction }
  }
  if (scanId) {
    try {
      await scansTable.insertOne({ _id: scanId, date, direction, createdAt: new Date(now) })
    } catch (error) {
      if (error?.code === 11000) {
        const current = await getDailyVisitorCount(countsTable, now)
        return { ...current, counted: false, duplicate: true, direction }
      }
      throw error
    }
  }
  const updated = await countsTable.findOneAndUpdate(
    { _id: date },
    { $inc: { count: 1 }, $set: { updatedAt: new Date(now) } },
    { upsert: true, returnDocument: 'after' },
  )
  return {
    date,
    count: updated.count,
    updatedAt: updated.updatedAt,
    counted: true,
    duplicate: false,
    direction,
  }
}
