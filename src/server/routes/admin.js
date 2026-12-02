import { adminProfileInput, adminProfileProjection, publicAdminProfile } from '../admin-profile.js'
import { digest, formatOf, InputError, maxBytes, uploadAsset } from '../images.js'
import { mediaFolder } from '../media-folders.js'
import { accountPage, findAccount, prepareAccounts, updateAccount } from '../account-storage.js'
import { createUser, requireRole } from '../auth.js'
import { transaction } from '../database.js'
import { endpoint, HttpError, textField } from '../http.js'
import { audit, bookings, businesses, inventory, id, page, recordAudit } from '../platform.js'

const grants = {
  owner: ['overview', 'businesses', 'accounts', 'reservations', 'activity', 'team'],
  reviewer: ['overview', 'businesses', 'activity'],
  support: ['overview', 'accounts', 'reservations'],
  collector: ['overview'],
}
const transitions = {
  approve: ['pending', 'approved'], reject: ['pending', 'rejected'], correct: [['pending', 'approved'], 'changes_requested'],
  suspend: ['approved', 'suspended'], reactivate: ['suspended', 'approved'],
}
const userFields = { name: 1, email: 1, role: 1, access: 1, disabled: 1, createdAt: 1 }
function permit(user, view) {
  if (!grants[user.access]?.includes(view)) throw new HttpError(403, 'Your account does not have this permission.')
}
function search(query, fields) {
  if (!query.q) return {}
  const term = textField(query.q, 'search term', 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return { $or: fields.map(field => ({ [field]: { $regex: term, $options: 'i' } })) }
}

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'super_admin')
  if (req.method === 'GET') {
    const view = req.query.view
    if (!view) return res.status(200).json({ user })
    if (view === 'profile') {
      const record = await findAccount({ _id: id(user.id), role: 'super_admin' }, { projection: adminProfileProjection })
      return res.status(200).json({ profile: publicAdminProfile(record) })
    }
    permit(user, ['business-inventory', 'providers'].includes(view) ? 'businesses' : view)
    if (view === 'business-inventory') {
      const businessId = id(req.query.id)
      const business = await (await businesses()).findOne({ _id: businessId, status: { $ne: 'deleted' } })
      if (!business) throw new HttpError(404, 'Business not found.')
      return res.status(200).json({ items: await (await inventory()).find({ businessId, deleted: { $ne: true } }).sort({ name: 1 }).toArray() })
    }
    const query = req.query
    if (view === 'overview') {
      const table = await businesses()
      const counts = await table.aggregate([{ $match: { status: { $ne: 'deleted' } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]).toArray()
      const latest = grants[user.access].includes('businesses') ? await table.find({ status: 'pending' }).sort({ _id: 1 }).limit(5).toArray() : []
      return res.status(200).json({ counts: Object.fromEntries(counts.map(row => [row._id, row.count])), latest, views: grants[user.access] })
    }
    if (view === 'businesses') {
      const filter = { ...search(query, ['name', 'location', 'contact']), status: { $ne: 'deleted' } }
      if (query.status) filter.status = textField(query.status, 'status', 30)
      return res.status(200).json(await page(await businesses(), filter, query))
    }
    if (view === 'providers') {
      const result = await accountPage({ role: 'vendor', ...search(query, ['name', 'email', 'vendorProfile.name', 'vendorProfile.ownerName', 'vendorProfile.contact', 'vendorProfile.location']) }, query,
        { name: 1, email: 1, vendorProfile: 1, disabled: 1, createdAt: 1 })
      const services = await (await businesses()).find({ ownerId: { $in: result.records.map(row => row._id) }, status: { $ne: 'deleted' } }).sort({ createdAt: -1 }).toArray()
      result.records = result.records.map(provider => ({ ...provider, services: services.filter(service => service.ownerId.equals(provider._id)) }))
      return res.status(200).json(result)
    }
    if (view === 'accounts' || view === 'team') {
      const role = view === 'team' ? 'super_admin' : { $in: ['vendor', 'customer'] }
      return res.status(200).json(await accountPage({ role, ...search(query, ['name', 'email']) }, query, userFields))
    }
    if (view === 'reservations') {
      const filter = search(query, ['businessName', 'guest', 'contact', 'itemName'])
      if (query.category) {
        if (!['hotel', 'restaurant', 'other'].includes(query.category)) throw new HttpError(400, 'Choose a service category.')
        filter.kind = { hotel: 'room', restaurant: 'seating', other: 'service' }[query.category]
      }
      if (query.status) {
        if (!['confirmed', 'cancelled'].includes(query.status)) throw new HttpError(400, 'Choose a reservation status.')
        filter.status = query.status
      }
      return res.status(200).json(await page(await bookings(), filter, query))
    }
    return res.status(200).json(await page(await audit(), search(query, ['actor', 'subject', 'action']), query))
  }
  const input = req.body
  if (['profile', 'profilePhoto'].includes(input.action)) {
    let fields
    if (input.action === 'profile') fields = adminProfileInput(input)
    else {
      if (typeof input.data !== 'string' || input.data.length > Math.ceil(maxBytes / 3) * 4) throw new HttpError(400, 'Choose an image up to 3 MiB.')
      const bytes = Buffer.from(input.data, 'base64')
      if (bytes.toString('base64') !== input.data) throw new HttpError(400, 'Invalid image.')
      let format
      try { format = formatOf(bytes) } catch (error) { if (error instanceof InputError) throw new HttpError(400, error.message); throw error }
      const folder = mediaFolder('super_admin', 'profiles', user.id)
      fields = { photo: await uploadAsset(bytes, format, user.name, folder + '/' + digest(bytes), folder) }
    }
    const record = await updateAccount({ _id: id(user.id), role: 'super_admin' }, { $set: fields }, { returnDocument: 'after', projection: adminProfileProjection })
    return res.status(200).json({ profile: publicAdminProfile(record) })
  }
  const logs = await audit()
  if (Object.hasOwn(transitions, input.action)) {
    permit(user, 'businesses')
    const [from, status] = transitions[input.action]
    const note = ['reject', 'correct', 'suspend'].includes(input.action) ? textField(input.note, 'review reason', 1000) :
      (input.note ? textField(input.note, 'review note', 1000) : '')
    const changeArea = input.action === 'correct' ? textField(input.changeArea, 'area to change', 200) : ''
    const suggestion = input.action === 'correct' ? textField(input.suggestion, 'suggested changes', 1000) : ''
    const table = await businesses()
    const revision = input.revision
    if (!Number.isSafeInteger(revision) || revision < 0) throw new HttpError(400, 'Refresh the application before reviewing.')
    await transaction(async session => {
      const business = await table.findOneAndUpdate({ _id: id(input.id), status: Array.isArray(from) ? { $in: from } : from,
        $expr: { $eq: [{ $ifNull: ['$revision', 0] }, revision] } },
        { $set: { status, reviewNote: note, changeArea, suggestion, reviewedAt: new Date() },
          $push: { reviewHistory: { action: input.action, note, changeArea, suggestion, at: new Date() } }, $inc: { revision: 1 } }, { session, returnDocument: 'after' })
      if (!business) throw new HttpError(409, 'This application has changed. Refresh before reviewing it.')
      await recordAudit(logs, user, input.action, business.name, [note, changeArea, suggestion].filter(Boolean).join(' — '), session)
    })
  } else if (input.action === 'teammate') {
    permit(user, 'team')
    if (!['reviewer', 'support', 'collector'].includes(input.access)) throw new HttpError(400, 'Choose a team permission.')
    await prepareAccounts()
    await transaction(async session => {
      const member = await createUser(input, 'super_admin', { access: input.access, session })
      await recordAudit(logs, user, 'create teammate', member.email, input.access, session)
    })
  } else if (['disable', 'enable'].includes(input.action)) {
    if (user.access !== 'owner') throw new HttpError(403, 'Owner access required.')
    await prepareAccounts()
    const disabled = input.action === 'disable'
    await transaction(async session => {
      const target = await updateAccount({ _id: id(input.id), disabled: disabled ? { $ne: true } : true,
        $or: [{ role: { $in: ['vendor', 'customer'] } }, { role: 'super_admin', access: { $in: ['reviewer', 'support', 'collector'] } }] },
        { $set: { disabled }, $inc: { epoch: 1 } }, { session, returnDocument: 'after' })
      if (!target) throw new HttpError(409, 'This account cannot be changed.')
      await recordAudit(logs, user, input.action, target.email, '', session)
    })
  } else throw new HttpError(400, 'Unknown admin action.')
  res.status(200).json({ saved: true })
})
