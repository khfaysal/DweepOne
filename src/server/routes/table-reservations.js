import { tableLabels } from '../../shared/restaurant-tables.js'
import { requireRole } from '../auth.js'
import { transaction } from '../database.js'
import { endpoint, HttpError } from '../http.js'
import { businesses, id, page } from '../platform.js'
import { restaurantTables, tableReservations, tableSettings, tableRequest, guestFields, selectedTables, tableAvailability, remainingTables, peakTables, minutes, dhakaDate } from '../table-reservations.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const view = req.query.view
  if (req.method === 'GET' && view === 'restaurants') {
    // A vendor account represents one restaurant; its dish posts share one table pool.
    const rows = await (await businesses()).aggregate([
      { $match: { category: 'restaurant', status: 'approved' } },
      { $sort: { _id: 1 } },
      { $group: { _id: '$ownerId', name: { $first: '$name' }, contact: { $first: '$contact' }, location: { $first: '$location' }, mapLocation: { $first: '$mapLocation' }, photo: { $first: '$photo' }, photos: { $first: '$photos' } } },
      { $sort: { name: 1 } },
    ]).toArray()
    const configs = await (await restaurantTables()).find({ _id: { $in: rows.map(row => row._id) } }).toArray()
    return res.status(200).json({ restaurants: rows.map(row => {
      const config = configs.find(config => config._id.equals(row._id))
      return { ...row, booking: config ? { count: config.count, opens: config.opens, closes: config.closes } : null }
    }) })
  }
  const vendor = view === 'vendor'
  const user = await requireRole(req, vendor ? 'vendor' : 'customer')
  const userId = id(user.id)
  const configs = await restaurantTables(), reservations = await tableReservations(), businessesTable = await businesses()
  if (req.method === 'GET' && vendor) {
    const filter = { ownerId: userId }
    return res.status(200).json({
      ...await page(reservations, filter, req.query),
      unread: await reservations.countDocuments({ ...filter, vendorReadAt: null }),
      config: await configs.findOne({ _id: userId }),
      restaurant: await businessesTable.findOne({ ownerId: userId, category: 'restaurant', status: 'approved' }, { projection: { name: 1 } }),
    })
  }
  if (req.method === 'GET' && view === 'mine') return res.status(200).json(await page(reservations, { customerId: userId }, req.query))
  if (req.method === 'GET' && view === 'availability') {
    const ownerId = id(req.query.restaurantId)
    const entry = tableRequest({ ...req.query, quantity: Number(req.query.quantity) })
    const restaurant = await businessesTable.findOne({ ownerId, category: 'restaurant', status: 'approved' })
    if (!restaurant) throw new HttpError(404, 'Restaurant is unavailable.')
    const config = await configs.findOne({ _id: ownerId })
    const rows = await reservations.find({ ownerId, date: entry.date, status: 'confirmed' }).toArray()
    const tables = tableAvailability(config, rows, entry)
    return res.status(200).json({ tables, remaining: tables.filter(table => table.available).length })
  }
  if (req.method !== 'POST') throw new HttpError(400, 'Choose a reservation view.')
  const input = req.body
  if (vendor && input.action === 'read') {
    await reservations.updateOne({ _id: id(input.bookingId), ownerId: userId }, { $set: { vendorReadAt: new Date() } })
    return res.status(200).json({ saved: true })
  }
  if (vendor && input.action === 'settings') {
    if (!await businessesTable.findOne({ ownerId: userId, category: 'restaurant', status: 'approved' })) throw new HttpError(409, 'An approved restaurant is required to enable table reservations.')
    const fields = tableSettings(input)
    await transaction(async session => {
      // All booking/configuration mutations write this document first to serialize capacity checks.
      await configs.updateOne({ _id: userId }, { $inc: { revision: 1 } }, { upsert: true, session })
      const rows = await reservations.find({ ownerId: userId, status: 'confirmed', date: { $gte: dhakaDate() } }, { session }).toArray()
      for (const date of new Set(rows.map(row => row.date))) {
        const day = rows.filter(row => row.date === date)
        if (peakTables(day) > fields.count || day.some(row => row.tables?.some(label => !tableLabels(fields.count).includes(label))) || day.some(row => minutes(row.start) < minutes(fields.opens) || minutes(row.end) > minutes(fields.closes))) {
          throw new HttpError(409, 'These hours or table counts conflict with existing reservations. Resolve those bookings first.')
        }
      }
      await configs.updateOne({ _id: userId }, { $set: fields }, { session })
    })
    return res.status(200).json({ saved: true })
  }
  if (input.action === 'cancel') {
    const filter = { _id: id(input.bookingId), [vendor ? 'ownerId' : 'customerId']: userId }
    await transaction(async session => {
      const booking = await reservations.findOne(filter, { session })
      if (!booking || booking.status !== 'confirmed') throw new HttpError(409, 'Select a confirmed reservation.')
      if (Date.parse(booking.date + 'T' + booking.start + ':00+06:00') <= Date.now()) throw new HttpError(409, 'This reservation has already started.')
      await configs.updateOne({ _id: booking.ownerId }, { $inc: { revision: 1 } }, { session })
      await reservations.updateOne(filter, { $set: { status: 'cancelled', vendorReadAt: vendor ? new Date() : null, updatedAt: new Date() } }, { session })
    })
    return res.status(200).json({ saved: true })
  }
  if (vendor || input.action !== 'reserve') throw new HttpError(400, 'Unknown reservation action.')
  const ownerId = id(input.restaurantId)
  const tables = selectedTables(input.tables)
  const entry = { ...tableRequest({ ...input, quantity: tables.length }), ...guestFields(input), tables }
  if (typeof input.requestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(input.requestId)) throw new HttpError(400, 'A reservation reference is required.')
  const booking = await transaction(async session => {
    const config = await configs.findOneAndUpdate({ _id: ownerId }, { $inc: { revision: 1 } }, { session, returnDocument: 'after' })
    if (!config) throw new HttpError(409, 'This restaurant has not enabled table reservations yet.')
    const prior = await reservations.findOne({ customerId: userId, requestId: input.requestId }, { session })
    if (prior) {
      if (!prior.ownerId.equals(ownerId) || Object.keys(entry).some(key => key === 'tables' ? JSON.stringify(prior.tables) !== JSON.stringify(entry.tables) : prior[key] !== entry[key])) throw new HttpError(409, 'This reference belongs to another reservation.')
      return prior
    }
    // Lock the approved post too, so an admin suspension cannot race confirmation.
    const restaurant = await businessesTable.findOneAndUpdate({ ownerId, category: 'restaurant', status: 'approved' }, { $inc: { bookingRevision: 1 } }, { session, returnDocument: 'after' })
    if (!restaurant) throw new HttpError(409, 'This restaurant is no longer available.')
    const rows = await reservations.find({ ownerId, date: entry.date, status: 'confirmed' }, { session }).toArray()
    const available = new Set(tableAvailability(config, rows, entry).filter(table => table.available).map(table => table.label))
    if (entry.tables.some(label => !available.has(label)) || remainingTables(config, rows, entry) < entry.quantity) throw new HttpError(409, 'One or more selected tables are no longer available. Check tables again and choose another table or time.')
    const record = { ...entry, ownerId, customerId: userId, restaurantName: restaurant.name, status: 'confirmed', requestId: input.requestId, vendorReadAt: null, createdAt: new Date() }
    const { insertedId } = await reservations.insertOne(record, { session })
    return { ...record, _id: insertedId }
  })
  return res.status(200).json({ booking })
})
