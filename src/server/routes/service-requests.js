import { requireRole } from '../auth.js'
import { transaction } from '../database.js'
import { endpoint, HttpError, textField } from '../http.js'
import { businesses, id, page } from '../platform.js'
import { serviceRequests, serviceType, requestFields, transitionStatus } from '../service-requests.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const vendor = req.query.view === 'vendor'
  const user = await requireRole(req, vendor ? 'vendor' : 'customer')
  const userId = id(user.id)
  const table = await serviceRequests()
  const scope = { [vendor ? 'ownerId' : 'customerId']: userId }
  if (req.method === 'GET') return res.status(200).json({
    ...await page(table, scope, req.query),
    unread: await table.countDocuments({ ...scope, [vendor ? 'vendorReadAt' : 'customerReadAt']: null }),
  })
  const input = req.body
  if (!vendor && input.action === 'request') {
    if (typeof input.requestId !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(input.requestId)) throw new HttpError(400, 'A request reference is required.')
    const businessId = id(input.businessId)
    const businessTable = await businesses()
    const booking = await transaction(async session => {
      // Serialize requests with moderation/deletion of the same listing.
      const business = await businessTable.findOneAndUpdate({ _id: businessId, status: 'approved' }, { $inc: { bookingRevision: 1 } }, { session, returnDocument: 'after' })
      if (!business || !serviceType(business)) throw new HttpError(409, 'This service is no longer available.')
      const entry = requestFields(input, serviceType(business))
      const prior = await table.findOne({ customerId: userId, requestId: input.requestId }, { session })
      if (prior) {
        if (!prior.businessId.equals(businessId) || Object.keys(entry).some(key => prior[key] !== entry[key])) throw new HttpError(409, 'This reference belongs to another request.')
        return prior
      }
      const record = { ...entry, businessId, ownerId: business.ownerId, customerId: userId,
        businessName: business.name, listingName: business.dishName || business.name, businessContact: business.contact || '',
        requestId: input.requestId, status: 'pending', revision: 0, reply: '', vendorReadAt: null, customerReadAt: new Date(), createdAt: new Date() }
      const { insertedId } = await table.insertOne(record, { session })
      return { ...record, _id: insertedId }
    }).catch(error => {
      if (error.code === 11000) throw new HttpError(409, 'This request reference is already in use. Refresh your bookings before retrying.')
      throw error
    })
    return res.status(200).json({ booking })
  }
  if (!['read', 'confirm', 'decline', 'cancel'].includes(input.action)) throw new HttpError(400, 'Unknown request action.')
  if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new HttpError(400, 'Refresh the request before updating.')
  const filter = { ...scope, _id: id(input.bookingId), revision: input.revision }
  if (input.action === 'read') {
    await table.updateOne(filter, { $set: { [vendor ? 'vendorReadAt' : 'customerReadAt']: new Date() } })
    return res.status(200).json({ saved: true })
  }
  const businessTable = await businesses()
  await transaction(async session => {
    const booking = await table.findOne(filter, { session })
    if (!booking) throw new HttpError(409, 'Request not found or changed. Refresh and try again.')
    const begins = Date.parse(`${booking.date}T${booking.start}:00+06:00`)
    const status = transitionStatus(booking.status, input.action, vendor, begins)
    if (status === 'confirmed') {
      if (input.availabilityChecked !== true) throw new HttpError(400, 'Check availability before confirming this request.')
      const business = await businessTable.findOneAndUpdate({ _id: booking.businessId, ownerId: userId, status: 'approved' }, { $inc: { bookingRevision: 1 } }, { session, returnDocument: 'after' })
      if (!business || serviceType(business) !== (['order', 'seats'].includes(booking.kind) ? 'food' : booking.kind)) throw new HttpError(409, 'This service is no longer available.')
    }
    const reply = vendor ? textField(input.reply, 'reply with booking details or reason', 1500) : booking.reply
    const changed = await table.updateOne(filter, { $set: { status, reply, updatedAt: new Date(),
      vendorReadAt: vendor ? new Date() : null, customerReadAt: vendor ? null : new Date() }, $inc: { revision: 1 } }, { session })
    if (!changed.matchedCount) throw new HttpError(409, 'Request changed. Refresh and try again.')
  })
  return res.status(200).json({ saved: true })
})
