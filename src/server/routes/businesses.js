import { seaRouteCategories } from '../../shared/searoute-categories.js'
import { seaCategories } from '../../shared/sea-categories.js'
import { rideCategories } from '../../shared/ride-categories.js'
import { foodCategories } from '../../shared/food-categories.js'
import { stayCategories } from '../../shared/stay-categories.js'
import { vendorProfile, profileApplication } from '../vendor-profile.js'
import { serviceRequests } from '../service-requests.js'
import { ObjectId } from 'mongodb'
import { requireRole } from '../auth.js'
import { transaction } from '../database.js'
import { endpoint, HttpError } from '../http.js'
import { application, businesses, id, ownedBusiness, inventory, bookings } from '../platform.js'

const publicCatalogs = {
  stays: { category: 'hotel', field: 'stayCategory', types: stayCategories },
  food: { category: 'restaurant', field: 'foodCategory', types: foodCategories, kind: 'menu', itemsKey: 'menu' },
  rides: { category: 'other', serviceType: 'ride', field: 'rideCategory', types: rideCategories, kind: 'service', itemsKey: 'services' },
  sea: { category: 'other', serviceType: 'sea', field: 'seaCategory', types: seaCategories, kind: 'service', itemsKey: 'services' },
  searoute: { category: 'other', serviceType: 'searoute', field: 'seaRouteCategory', types: seaRouteCategories, kind: 'service', itemsKey: 'services' },
}

export default endpoint(['GET', 'POST'], async (req, res) => {
  const catalog = typeof req.query.view === 'string' && Object.hasOwn(publicCatalogs, req.query.view) ? publicCatalogs[req.query.view] : null
  if (req.method === 'GET' && catalog) {
    const rows = await (await businesses()).find({ category: catalog.category, ...(catalog.serviceType ? { serviceType: catalog.serviceType } : {}), status: 'approved', [catalog.field]: { $in: [...catalog.types.map(type => type.id), ...(catalog.category === 'restaurant' ? ['custom'] : [])] } },
      { projection: { name: 1, ...(catalog.category === 'restaurant' ? { dishName: 1, foodCategoryLabel: 1, category: 1 } : {}), description: 1, ...(catalog.serviceType !== 'searoute' ? { contact: 1 } : {}), location: 1, mapLocation: 1, [catalog.field]: 1, photo: 1, photos: 1 } }).sort({ name: 1 }).toArray()
    if (catalog.kind && rows.length) {
      const items = await (await inventory()).find({ businessId: { $in: rows.map(row => row._id) }, kind: catalog.kind, available: true, deleted: { $ne: true } },
        { projection: { businessId: 1, name: 1, price: 1 } }).sort({ name: 1 }).toArray()
      for (const row of rows) row[catalog.itemsKey] = items.filter(item => item.businessId.equals(row._id)).map(({ _id, name, price }) => ({ _id, name, price }))
    }
    return res.status(200).json({ businesses: rows })
  }
  const user = await requireRole(req, 'vendor')
  const ownerId = new ObjectId(user.id)
  const table = await businesses()
  if (req.method === 'GET') {
    const { id } = req.query
    if (id === undefined) return res.status(200).json({ businesses: await table.find({ ownerId, status: { $ne: 'deleted' } }).sort({ _id: -1 }).toArray() })
    const business = await ownedBusiness(user, id)
    return res.status(200).json({ business })
  }
  const input = req.body
  if (['edit', 'resubmit', 'delete'].includes(input.action)) {
    if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new HttpError(400, 'Refresh the business before editing.')
    const items = await inventory(), reservations = await bookings()
    const business = await transaction(async session => {
      const current = await table.findOneAndUpdate({ _id: id(input.id), ownerId, status: { $ne: 'deleted' },
        $expr: { $eq: [{ $ifNull: ['$revision', 0] }, input.revision] } },
        { $inc: { revision: 1 } }, { session, returnDocument: 'after' })
      if (!current) throw new HttpError(409, 'This business has changed or is not yours. Refresh and try again.')
      if (input.action === 'delete') {
        if (await (await serviceRequests()).findOne({ businessId: current._id, status: 'confirmed', $or: [{ date: { $gte: new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10) } }, { endDate: { $gte: new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10) } }] }, { session })) {
          throw new HttpError(409, 'Resolve confirmed client requests before deleting this business.')
        }
        if (await reservations.findOne({ businessId: current._id, status: 'confirmed', days: { $gte: new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10) } }, { session })) {
          throw new HttpError(409, 'Resolve current or upcoming confirmed reservations before deleting this business.')
        }
        await table.updateOne({ _id: current._id }, { $set: { status: 'deleted', deletedAt: new Date() } }, { session })
        await items.updateMany({ businessId: current._id }, { $set: { deleted: true, available: false } }, { session })
        return null
      }
      const fields = input.action === 'resubmit' ? profileApplication(input, await vendorProfile(user)) : application(input)
      if (fields.category !== current.category && await items.findOne({ businessId: current._id }, { session })) {
        throw new HttpError(409, 'The category cannot change after inventory has been created.')
      }
      if (input.action === 'resubmit' && !['changes_requested', 'rejected'].includes(current.status)) {
        throw new HttpError(409, 'Only returned or rejected applications can be resubmitted.')
      }
      const status = input.action === 'resubmit' ? 'pending' : current.status
      return table.findOneAndUpdate({ _id: current._id },
        { $set: { ...fields, status, updatedAt: new Date() } }, { session, returnDocument: 'after' })
    })
    return res.status(200).json({ business, deleted: input.action === 'delete' })
  }
  const fields = profileApplication(input, await vendorProfile(user))
  if (req.body.action && req.body.action !== 'create') throw new HttpError(400, 'Unknown application action.')
  const business = { ...fields, ownerId, status: 'pending', createdAt: new Date() }
  const { insertedId } = await table.insertOne(business)
  return res.status(201).json({ business: { ...business, _id: insertedId } })
})
