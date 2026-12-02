import { tableLabels } from '../shared/restaurant-tables.js'
import { collection } from './database.js'
import { HttpError, textField } from './http.js'
import { dateValue, numberValue } from './platform.js'

export const restaurantTables = () => collection('restaurantTables')
export const tableReservations = () => collection('tableReservations', [
  { key: { customerId: 1, requestId: 1 }, unique: true },
  { key: { ownerId: 1, date: 1, status: 1 } },
])
export const dhakaDate = (now = Date.now()) => new Date(now + 6 * 3600000).toISOString().slice(0, 10)
export function minutes(value) {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new HttpError(400, 'Enter a valid time.')
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}
export function tableSettings(input) {
  const count = numberValue(input.count, 'table count', 1, 1000)
  const opens = minutes(input.opens), closes = minutes(input.closes)
  if (closes <= opens) throw new HttpError(400, 'Closing time must be after opening time on the same day.')
  return { count, opens: input.opens, closes: input.closes }
}
export function tableRequest(input, now = Date.now()) {
  const date = dateValue(input.date)
  const start = minutes(input.start), end = minutes(input.end)
  if (end - start < 30) throw new HttpError(400, 'Choose a time range of at least 30 minutes on the same day.')
  const begins = Date.parse(date + 'T' + input.start + ':00+06:00')
  if (begins <= now || begins > now + 180 * 86400000) throw new HttpError(400, 'Choose a future time within the next 180 days.')
  return { date, start: input.start, end: input.end, quantity: numberValue(input.quantity, 'number of tables', 1, 1000) }
}
// Half-open intervals: a table finishing at 20:00 is free for a 20:00 arrival.
export function peakTables(rows, start = 0, end = 1440) {
  const events = []
  for (const row of rows) {
    if (row.status !== 'confirmed') continue
    const from = Math.max(start, minutes(row.start)), to = Math.min(end, minutes(row.end))
    if (from < to) events.push([from, row.quantity], [to, -row.quantity])
  }
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  let used = 0, peak = 0
  for (const [, delta] of events) { used += delta; peak = Math.max(peak, used) }
  return peak
}
export function remainingTables(config, rows, entry) {
  if (!config) throw new HttpError(409, 'This restaurant has not enabled table reservations yet.')
  if (minutes(entry.start) < minutes(config.opens) || minutes(entry.end) > minutes(config.closes)) throw new HttpError(409, 'Choose a time within the restaurant’s booking hours.')
  return Math.max(0, config.count - peakTables(rows, minutes(entry.start), minutes(entry.end)))
}
export function guestFields(input) {
  return { guest: textField(input.guest, 'guest name', 100), contact: textField(input.contact, 'phone or email', 150) }
}

export function selectedTables(value) {
  if (!Array.isArray(value) || !value.length || value.length > 1000 || value.some(label => typeof label !== 'string' || !/^[A-Z]{1,3}[12]$/.test(label)) || new Set(value).size !== value.length) {
    throw new HttpError(400, 'Choose one or more distinct tables.')
  }
  return [...value].sort()
}

export function tableAvailability(config, rows, entry) {
  remainingTables(config, rows, entry) // Validate configured hours before exposing selectable tables.
  const overlaps = rows.filter(row => row.status === 'confirmed' && minutes(row.start) < minutes(entry.end) && minutes(row.end) > minutes(entry.start))
  const occupied = new Set(overlaps.flatMap(row => row.tables || []))
  // Older quantity-only reservations still hold capacity until cancelled/completed.
  let unassigned = peakTables(overlaps.filter(row => !row.tables?.length), minutes(entry.start), minutes(entry.end))
  return tableLabels(config.count).map(label => {
    const held = occupied.has(label) || unassigned > 0
    if (!occupied.has(label) && unassigned > 0) unassigned--
    return { label, available: !held }
  })
}
