import { seaRouteCategories } from '../shared/searoute-categories.js'
import { seaCategories } from '../shared/sea-categories.js'
import { rideCategories } from '../shared/ride-categories.js'
import { validMapLocation } from '../shared/map-location.js'
import { foodCategories } from '../shared/food-categories.js'
import { stayCategories } from '../shared/stay-categories.js'
import { ObjectId } from 'mongodb'
import { collection, transaction } from './database.js'
import { HttpError, textField } from './http.js'

export const businesses = () => collection('businesses', [{ key: { ownerId: 1, _id: -1 } }, { key: { status: 1, _id: -1 } }])
export const inventory = () => collection('inventory', [{ key: { businessId: 1, _id: 1 } }])
export const bookings = () => collection('bookings', [{ key: { businessId: 1, date: 1 } }, { key: { itemId: 1, status: 1, date: 1 } }])
export const audit = () => collection('adminAuditLogs', [{ key: { createdAt: -1 } }])

export function id(value) {
  if (typeof value !== 'string' || !/^[0-9a-f]{24}$/i.test(value)) throw new HttpError(400, 'Invalid record ID.')
  return new ObjectId(value)
}
export function mapLocationFields(input) {
  if (input.mapLatitude === undefined && input.mapLongitude === undefined) return {}
  const values = [input.mapLatitude, input.mapLongitude]
  const blank = value => value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
  if (values.every(blank)) return { mapLocation: null }
  if (values.some(value => blank(value) || !['string', 'number'].includes(typeof value))) throw new HttpError(400, 'Enter both map latitude and longitude.')
  const mapLocation = { latitude: Number(input.mapLatitude), longitude: Number(input.mapLongitude) }
  if (!validMapLocation(mapLocation)) throw new HttpError(400, 'Enter valid map coordinates: latitude -90 to 90 and longitude -180 to 180.')
  return { mapLocation }
}

export function application(input) {
  if (!['hotel', 'restaurant', 'other'].includes(input.category)) throw new HttpError(400, 'Choose a business category.')
  if (input.category === 'hotel' && !stayCategories.some(category => category.id === input.stayCategory)) throw new HttpError(400, 'Choose a stay category.')
  if (input.category === 'restaurant' && input.foodCategory !== 'custom' && !foodCategories.some(category => category.id === input.foodCategory)) throw new HttpError(400, 'Choose a food category.')
  if (input.serviceType !== undefined && !['ride', 'sea', 'searoute', 'other'].includes(input.serviceType)) throw new HttpError(400, 'Choose a service type.')
  if (input.category === 'other' && input.serviceType === 'ride' && !rideCategories.some(type => type.id === input.rideCategory)) throw new HttpError(400, 'Choose a ride category.')
  if (input.category === 'other' && input.serviceType === 'sea' && !seaCategories.some(type => type.id === input.seaCategory)) throw new HttpError(400, 'Choose a sea experience category.')
  if (input.category === 'other' && input.serviceType === 'searoute' && !seaRouteCategories.some(type => type.id === input.seaRouteCategory)) throw new HttpError(400, 'Choose a SeaRoute category.')
  return {
    ...(input.category === 'other' ? { serviceType: input.serviceType || 'other', rideCategory: input.serviceType === 'ride' ? input.rideCategory : null, seaCategory: input.serviceType === 'sea' ? input.seaCategory : null, seaRouteCategory: input.serviceType === 'searoute' ? input.seaRouteCategory : null } : {}),
    ...mapLocationFields(input),
    ...(input.category === 'restaurant' ? {
      foodCategory: input.foodCategory,
      foodCategoryLabel: input.foodCategory === 'custom' ? textField(input.foodCategoryLabel, 'food category', 60).replace(/\s+/g, ' ') : '',
      ...(input.dishName !== undefined ? { dishName: textField(input.dishName, 'dish name', 120) } : {}),
    } : {}),
    ...(input.category === 'hotel' ? { stayCategory: input.stayCategory } : {}),
    category: input.category, name: textField(input.name, 'business name', 120),
    location: input.location ? textField(input.location, 'location', 200) : '',
    contact: input.contact ? textField(input.contact, 'contact', 150) : '',
    description: textField(input.description, 'business bio', 1500),
  }
}
export async function ownedBusiness(owner, value) {
  const business = await (await businesses()).findOne({ _id: id(value), ownerId: id(owner.id), status: { $ne: 'deleted' } })
  if (!business) throw new HttpError(404, 'Business not found.')
  return business
}

export function dateValue(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new HttpError(400, 'Choose a valid date.')
  const parsed = new Date(value + 'T00:00:00Z')
  if (!Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== value) throw new HttpError(400, 'Choose a valid date.')
  return value
}
export function numberValue(value, label, min, max, integer = true) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max ||
      (integer ? !Number.isInteger(value) : Math.abs(value * 100 - Math.round(value * 100)) > 0.00001)) {
    throw new HttpError(400, 'Enter a valid ' + label + '.')
  }
  return value
}
const types = { hotel: ['room'], restaurant: ['menu', 'seating'], other: ['service'] }
export function inventoryFields(input, category) {
  if (!types[category]?.includes(input.kind)) throw new HttpError(400, 'Choose an inventory type for this business.')
  if (typeof input.available !== 'boolean') throw new HttpError(400, 'Choose availability.')
  const slots = input.kind === 'seating' ? input.slots : []
  if (!Array.isArray(slots) || slots.length > 48 || (input.kind === 'seating' && !slots.length) ||
      slots.some(slot => typeof slot !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(slot))) throw new HttpError(400, 'Enter seating times in HH:MM format.')
  const mealPeriods = input.kind === 'menu' ? (input.mealPeriods ?? ['breakfast', 'lunch', 'evening', 'dinner']) : []
  if (!Array.isArray(mealPeriods) || (input.kind === 'menu' && !mealPeriods.length) || mealPeriods.length > 4 ||
      mealPeriods.some(period => !['breakfast', 'lunch', 'evening', 'dinner'].includes(period))) {
    throw new HttpError(400, 'Choose valid meal periods.')
  }
  const weekendPrice = input.kind === 'room' && input.weekendPrice != null
    ? numberValue(input.weekendPrice, 'weekend price in BDT', 0, 1000000, false) : null
  return { kind: input.kind, name: textField(input.name, 'item name', 120), weekendPrice, mealPeriods: [...new Set(mealPeriods)],
    price: numberValue(input.price, 'price in BDT', 0, 1000000, false),
    capacity: input.kind === 'menu' ? 0 : numberValue(input.capacity, 'capacity', 1, 10000),
    slots: [...new Set(slots)].sort(), available: input.available }
}

export function ruleFor(item, date) {
  const override = item.dates?.find(day => day.date === date)
  const weekend = [4, 5, 6].includes(new Date(date + 'T00:00:00Z').getUTCDay())
  const price = item.kind === 'room' && weekend ? (item.weekendPrice ?? item.price) : item.price
  return { price: override?.price ?? price, capacity: override?.capacity ?? item.capacity,
    available: item.available && (override?.available ?? true) }
}

export function reservationFields(input, item) {
  if (item.kind === 'menu') throw new HttpError(400, 'Choose a reservable inventory item.')
  const date = dateValue(input.date)
  const end = item.kind === 'room' ? dateValue(input.end) : null
  const nights = end ? (Date.parse(end) - Date.parse(date)) / 86400000 : 1
  if (nights < 1 || nights > 90) throw new HttpError(400, 'Choose a stay of 1 to 90 nights.')
  const slot = item.kind === 'seating' ? input.slot : null
  if (item.kind === 'seating' && !item.slots.includes(slot)) throw new HttpError(400, 'Choose an available seating time.')
  const quantity = numberValue(input.quantity, 'reservation quantity', 1, 10000)
  const days = Array.from({ length: nights }, (_, i) => new Date(Date.parse(date) + i * 86400000).toISOString().slice(0, 10))
  return { guest: textField(input.guest, 'guest name', 100), contact: textField(input.contact, 'guest contact', 150),
    date, end, days, slot, quantity, itemName: item.name, kind: item.kind,
    total: days.reduce((sum, day) => sum + Math.round(ruleFor(item, day).price * 100) * quantity, 0) / 100 }
}

// Every catalog or reservation writer locks the same approved business before inspecting capacity.
export async function manageBusiness(owner, value, work, allowed = ['approved']) {
  const [table, items, reservations] = await Promise.all([businesses(), inventory(), bookings()])
  return transaction(async session => {
    const business = await table.findOneAndUpdate({ _id: id(value), ownerId: id(owner.id), status: { $in: allowed } },
      { $inc: { revision: 1 } }, { session, returnDocument: 'after' })
    if (!business) throw new HttpError(409, 'Select an approved business you own.')
    return work({ business, items, reservations, session })
  })
}

export function occupancy(rows) {
  const used = new Map()
  for (const row of rows) {
    for (const date of row.days) {
      const key = date + '/' + (row.slot || '')
      used.set(key, (used.get(key) || 0) + row.quantity)
    }
  }
  return used
}

export async function checkCommittedCapacity(reservations, item, session, day) {
  const today = new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10)
  const rows = await reservations.find({ itemId: item._id, status: 'confirmed', days: day || { $gte: today } },
    { session, projection: { days: 1, quantity: 1, slot: 1 } }).toArray()
  for (const [key, quantity] of occupancy(rows)) {
    const [date, slot] = key.split('/')
    if (date < today || (day && date !== day)) continue
    if (quantity > ruleFor(item, date).capacity || (slot && !item.slots.includes(slot))) {
      throw new HttpError(409, 'Existing reservations need this capacity or seating time on ' + date + '.')
    }
  }
}

export async function recordAudit(logs, actor, action, subject, note, session) {
  await logs.insertOne({ actorId: id(actor.id), actor: actor.name, action, subject, note, createdAt: new Date() }, { session })
}

export async function page(table, filter, query, projection = {}) {
  const condition = { ...filter }
  if (query.after) condition._id = { $lt: id(query.after) }
  const rows = await table.find(condition, { projection }).sort({ _id: -1 }).limit(51).toArray()
  const more = rows.length > 50
  const records = rows.slice(0, 50)
  return { records, next: more ? records.at(-1)._id.toString() : null }
}
