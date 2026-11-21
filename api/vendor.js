import { requireRole } from '../server/auth.js'
import { endpoint, HttpError, textField } from '../server/http.js'
import { digest, formatOf, InputError, maxBytes, uploadAsset } from '../server/images.js'
import { businesses, bookings, checkCommittedCapacity, dateValue, id, inventory, inventoryFields, manageBusiness, numberValue, occupancy, ownedBusiness,
  page, reservationFields, ruleFor } from '../server/platform.js'

async function attachPhoto(user, input) {
  const business = await ownedBusiness(user, input.businessId)
  const itemFilter = input.itemId ? { _id: id(input.itemId), businessId: business._id } : null
  const statuses = itemFilter ? ['approved'] : ['pending', 'changes_requested', 'approved']
  if (!statuses.includes(business.status)) throw new HttpError(409, 'Image changes are closed for this business.')
  if (itemFilter && !await (await inventory()).findOne(itemFilter)) throw new HttpError(404, 'Item not found.')
  if (typeof input.data !== 'string' || input.data.length > Math.ceil(maxBytes / 3) * 4) throw new HttpError(400, 'Choose an image up to 3 MiB.')
  const bytes = Buffer.from(input.data, 'base64')
  if (bytes.toString('base64') !== input.data) throw new HttpError(400, 'Invalid image.')
  let format
  try { format = formatOf(bytes) } catch (err) { if (err instanceof InputError) throw new HttpError(400, err.message); throw err }
  const folder = 'dweep/businesses/' + business._id
  const photo = await uploadAsset(bytes, format, business.name, folder + '/' + digest(bytes), folder)
  if (itemFilter) {
    await manageBusiness(user, input.businessId, async ({ items, session }) => {
      const result = await items.updateOne(itemFilter, { $set: { photo } }, { session })
      if (!result.matchedCount) throw new HttpError(404, 'Item not found.')
    })
  } else {
    const result = await (await businesses()).updateOne({ _id: business._id, ownerId: business.ownerId, status: { $in: statuses } },
      { $set: { photo }, $inc: { revision: 1 } })
    if (!result.matchedCount) throw new HttpError(409, 'The business status changed. Refresh to continue.')
  }
}

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'vendor')
  if (req.method === 'GET') {
    const business = await ownedBusiness(user, req.query.businessId)
    const filter = { businessId: business._id }
    if (req.query.view === 'availability') {
      const item = await (await inventory()).findOne({ ...filter, _id: id(req.query.itemId) })
      if (!item || item.kind === 'menu') throw new HttpError(404, 'Reservable item not found.')
      const date = dateValue(req.query.date)
      const rows = await (await bookings()).find({ itemId: item._id, status: 'confirmed', days: date },
        { projection: { quantity: 1, days: 1, slot: 1 } }).toArray()
      const used = occupancy(rows)
      const rule = ruleFor(item, date)
      const slots = (item.kind === 'seating' ? item.slots : ['']).map(slot => {
        const reserved = used.get(date + '/' + slot) || 0
        return { slot, reserved, remaining: rule.available && business.status === 'approved' ? Math.max(0, rule.capacity - reserved) : 0 }
      })
      return res.status(200).json({ price: rule.price, slots })
    }
    if (req.query.view === 'reservations') return res.status(200).json(await page(await bookings(), filter, req.query))
    const items = await (await inventory()).find(filter).sort({ name: 1 }).toArray()
    const reservations = await page(await bookings(), filter, {})
    return res.status(200).json({ business, items, reservations })
  }
  const input = req.body
  if (input.action === 'photo') {
    await attachPhoto(user, input)
    return res.status(200).json({ saved: true })
  }
  const result = await manageBusiness(user, input.businessId, async ({ business, items, reservations, session }) => {
    const filter = { businessId: business._id }
    if (input.action === 'details') {
      await (await businesses()).updateOne({ _id: business._id }, { $set: {
        description: textField(input.description, 'description', 1500), contact: textField(input.contact, 'contact', 150),
      } }, { session })
      return
    }
    if (input.action === 'cancel') {
      const changed = await reservations.updateOne({ ...filter, _id: id(input.bookingId), status: 'confirmed' },
        { $set: { status: 'cancelled', updatedAt: new Date() } }, { session })
      if (!changed.matchedCount) throw new HttpError(409, 'Select a confirmed reservation.')
      return
    }
    const item = input.itemId ? await items.findOne({ ...filter, _id: id(input.itemId) }, { session }) : null
    if (input.itemId && !item) throw new HttpError(404, 'Inventory item not found.')
    if (input.action === 'item') {
      const fields = inventoryFields(input, business.category)
      if (item) {
        if (item.kind !== fields.kind) throw new HttpError(400, 'The inventory type cannot be changed.')
        await checkCommittedCapacity(reservations, { ...item, ...fields }, session)
        await items.updateOne({ _id: item._id }, { $set: fields }, { session })
      } else await items.insertOne({ ...filter, ...fields, createdAt: new Date(), dates: [] }, { session })
      return
    }
    if (!item) throw new HttpError(400, 'Select an inventory item.')
    if (input.action === 'date') {
      const date = dateValue(input.date)
      const dates = (item.dates || []).filter(row => row.date !== date)
      if (input.reset !== true) {
        if (typeof input.available !== 'boolean') throw new HttpError(400, 'Choose availability.')
        dates.push({ date, price: numberValue(input.price, 'price', 0, 1000000, false),
          capacity: numberValue(input.capacity, 'capacity', 0, 10000), available: input.available })
      }
      await checkCommittedCapacity(reservations, { ...item, dates }, session, date)
      await items.updateOne({ _id: item._id }, { $set: { dates } }, { session })
      return
    }
    if (input.action !== 'reserve') throw new HttpError(400, 'Unknown inventory action.')
    const entry = reservationFields(input, item)
    const token = input.requestId
    if (typeof token !== 'string' || !/^[a-f0-9-]{36}$/i.test(token)) throw new HttpError(400, 'A reservation reference is required.')
    const prior = await reservations.findOne({ ...filter, requestId: token }, { session })
    if (prior) {
      if (!prior.itemId.equals(item._id) || ['guest','contact','date','end','slot','quantity'].some(key => prior[key] !== entry[key])) {
        throw new HttpError(409, 'This reservation reference already belongs to another booking.')
      }
      return { bookingId: prior._id }
    }
    const existing = await reservations.find({ itemId: item._id, status: 'confirmed', slot: entry.slot, days: { $in: entry.days } },
      { session, projection: { days: 1, quantity: 1, slot: 1 } }).toArray()
    const used = occupancy(existing)
    for (const day of entry.days) {
      const rule = ruleFor(item, day)
      const reserved = used.get(day + '/' + (entry.slot || '')) || 0
      if (!rule.available || reserved + entry.quantity > rule.capacity) throw new HttpError(409, 'Insufficient availability on ' + day + '.')
    }
    const { insertedId } = await reservations.insertOne({ ...entry, ...filter, itemId: item._id, businessName: business.name,
      requestId: token, status: 'confirmed', createdAt: new Date() }, { session })
    return { bookingId: insertedId }
  }, input.action === 'cancel' ? ['approved', 'suspended'] : ['approved'])
  res.status(200).json(result || { saved: true })
})
