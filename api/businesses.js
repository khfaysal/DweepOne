import { ObjectId } from 'mongodb'
import { requireRole } from '../server/auth.js'
import { endpoint, HttpError } from '../server/http.js'
import { application, businesses, id, ownedBusiness } from '../server/platform.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'vendor')
  const ownerId = new ObjectId(user.id)
  const table = await businesses()
  if (req.method === 'GET') {
    const { id } = req.query
    if (id === undefined) return res.status(200).json({ businesses: await table.find({ ownerId }).sort({ _id: -1 }).toArray() })
    const business = await ownedBusiness(user, id)
    return res.status(200).json({ business })
  }
  const fields = application(req.body)
  if (req.body.action === 'resubmit') {
    const business = await table.findOneAndUpdate({ _id: id(req.body.id), ownerId, status: 'changes_requested' },
      { $set: { ...fields, status: 'pending', updatedAt: new Date() }, $inc: { revision: 1 } }, { returnDocument: 'after' })
    if (!business) throw new HttpError(409, 'Only applications returned for corrections can be resubmitted.')
    return res.status(200).json({ business })
  }
  if (req.body.action && req.body.action !== 'create') throw new HttpError(400, 'Unknown application action.')
  const business = { ...fields, ownerId, status: 'pending', createdAt: new Date() }
  const { insertedId } = await table.insertOne(business)
  return res.status(201).json({ business: { ...business, _id: insertedId } })
})
