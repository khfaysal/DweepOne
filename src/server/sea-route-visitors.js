import { collection } from './database.js'
import { HttpError } from './http.js'
import { dhakaDate } from './table-reservations.js'

export const seaRouteDailyCounts = () => collection('seaRouteDailyCounts')
export const seaRouteVisitorScans = () => collection('seaRouteVisitorScans', [
  { key: { date: 1, createdAt: 1 } },
])

function visitorPeriod(now) {
  // The reporting day begins at 06:00 Bangladesh time (UTC+06:00).
  const date = dhakaDate(now - 6 * 3600000)
  const startsAt = Date.parse(`${date}T06:00:00+06:00`)
  const closesAt = startsAt + 12 * 3600000
  const resetsAt = startsAt + 24 * 3600000
  const acceptingScans = now < closesAt
  return { date, acceptingScans, nextUpdateAt: new Date(acceptingScans ? closesAt : resetsAt).toISOString() }
}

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
  const period = visitorPeriod(now)
  const { date } = period
  const doc = await countsTable.findOne({ _id: date })
  return { ...period, count: doc?.count ?? 0, updatedAt: doc?.updatedAt ?? null }
}

export async function recordVisitorScan(countsTable, scansTable, input, now = Date.now()) {
  const { direction, scanId } = scanPayload(input)
  const period = visitorPeriod(now)
  const { date, acceptingScans } = period
  if (direction !== 'incoming' || !acceptingScans) {
    const current = await getDailyVisitorCount(countsTable, now)
    return { ...current, counted: false, duplicate: false, direction, ...(!acceptingScans && { reason: 'outside-hours' }) }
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
    ...period,
    count: updated.count,
    updatedAt: updated.updatedAt,
    counted: true,
    duplicate: false,
    direction,
  }
}
