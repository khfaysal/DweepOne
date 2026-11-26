import { requireRole } from '../server/auth.js'
import { endpoint, HttpError } from '../server/http.js'
import { businesses, id, ownedBusiness } from '../server/platform.js'
import { permitBusinessPlaceCategory, permitPlaceOwner, placeFields, places } from '../server/places.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'vendor')
  const table = await places()
  if (req.method === 'GET') {
    const owned = await (await businesses()).find({ ownerId: id(user.id) }, { projection: { _id: 1 } }).toArray()
    const records = owned.length ? await table.find({ businessId: { $in: owned.map(item => item._id) } })
      .sort({ _id: -1 }).limit(100).toArray() : []
    return res.status(200).json({ records })
  }
  const input = req.body
  if (!['submit', 'resubmit'].includes(input.action)) throw new HttpError(400, 'Unknown location action.')
  const business = await ownedBusiness(user, input.businessId)
  permitPlaceOwner(user, business)
  const fields = placeFields(input)
  permitBusinessPlaceCategory(business, fields.category)
  if (fields.businessId.toString() !== business._id.toString()) throw new HttpError(400, 'Choose the owned business for this place.')
  const now = new Date()
  if (input.action === 'submit') {
    const record = { ...fields, status: 'pending', submittedBy: id(user.id),
      verification: { status: 'unverified', note: 'Awaiting geography review.' },
      revision: 0, createdAt: now, updatedAt: now }
    try {
      const { insertedId } = await table.insertOne(record)
      return res.status(201).json({ record: { ...record, _id: insertedId } })
    } catch (error) {
      if (error.code === 11000) throw new HttpError(409, 'This business already has a place submission.')
      throw error
    }
  }
  if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new HttpError(400, 'Refresh the place before resubmitting.')
  const record = await table.findOneAndUpdate({ _id: id(input.id), businessId: business._id,
    status: { $in: ['pending', 'changes_requested'] }, revision: input.revision },
  { $set: { ...fields, status: 'pending', updatedAt: now,
    verification: { status: 'unverified', note: 'Awaiting geography review.' } },
    $unset: { reviewedAt: '' }, $inc: { revision: 1 } }, { returnDocument: 'after' })
  if (!record) throw new HttpError(409, 'This location changed or is no longer open for edits.')
  res.status(200).json({ record })
})
