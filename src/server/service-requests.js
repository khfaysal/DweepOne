import { collection } from './database.js'
import { HttpError, textField } from './http.js'
import { dateValue, numberValue } from './platform.js'
import { guestFields, minutes } from './table-reservations.js'

export const serviceRequests = () => collection('serviceRequests', [
  { key: { customerId: 1, requestId: 1 }, unique: true },
  { key: { ownerId: 1, _id: -1 } },
  { key: { businessId: 1, status: 1, date: 1 } },
])
export function serviceType(business) {
  return business.category === 'hotel' ? 'stay' : business.category === 'restaurant' ? 'food'
    : business.category === 'other' && ['ride', 'sea'].includes(business.serviceType) ? business.serviceType : null
}
export function requestFields(input, type, now = Date.now()) {
  const kind = type === 'food' ? input.kind : type
  if (!['stay', 'order', 'seats', 'ride', 'sea'].includes(kind) || (type === 'food' && !['order', 'seats'].includes(kind))) throw new HttpError(400, 'Choose a supported booking type.')
  const date = dateValue(input.date)
  minutes(input.start)
  const begins = Date.parse(`${date}T${input.start}:00+06:00`)
  if (begins <= now || begins > now + 180 * 86400000) throw new HttpError(400, 'Choose a future time within the next 180 days.')
  const endDate = kind === 'stay' ? dateValue(input.endDate) : null
  if (endDate) {
    const nights = (Date.parse(endDate) - Date.parse(date)) / 86400000
    if (nights < 1 || nights > 90) throw new HttpError(400, 'Choose a stay of 1 to 90 nights.')
  }
  const end = ['seats', 'ride', 'sea'].includes(kind) ? input.end : null
  if (end !== null && minutes(end) <= minutes(input.start)) throw new HttpError(400, 'End time must be after start time on the same day.')
  return { ...guestFields(input), kind, date, start: input.start, end, endDate,
    quantity: numberValue(input.quantity, 'quantity', 1, 1000),
    guests: numberValue(input.guests, 'number of guests', 1, 1000),
    message: input.message ? textField(input.message, 'message', 1500) : '',
    pickup: kind === 'ride' ? textField(input.pickup, 'pickup location', 200) : '',
  }
}
export function transitionStatus(current, action, vendor, begins, now = Date.now()) {
  if (action === 'confirm' && vendor && current === 'pending' && begins > now) return 'confirmed'
  if (action === 'decline' && vendor && current === 'pending') return 'declined'
  if (action === 'cancel' && (current === 'pending' || (current === 'confirmed' && begins > now))) return 'cancelled'
  throw new HttpError(409, 'This request has changed or cannot be updated. Refresh and try again.')
}
