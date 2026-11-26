import { requireRole } from '../server/auth.js'
import { transaction } from '../server/database.js'
import { endpoint, HttpError, textField } from '../server/http.js'
import { audit, businesses, id, page, recordAudit } from '../server/platform.js'
import { permitBusinessPlaceCategory, permitPlaceReviewer, placeFields, places, reviewPlace } from '../server/places.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  const user = await requireRole(req, 'super_admin')
  permitPlaceReviewer(user)
  const table = await places()
  if (req.method === 'GET') {
    const filter = req.query.status ? { status: textField(req.query.status, 'status', 30) } : {}
    return res.status(200).json(await page(table, filter, req.query))
  }
  const input = req.body
  const now = new Date()
  if (input.action === 'create') {
    const fields = placeFields(input)
    if (fields.businessId) {
      const business = await (await businesses()).findOne({ _id: fields.businessId, status: 'approved' })
      if (!business) throw new HttpError(409, 'Select an approved business for this place.')
      permitBusinessPlaceCategory(business, fields.category)
    }
    const record = { ...fields, status: 'pending', submittedBy: id(user.id),
      verification: { status: 'unverified', note: 'Awaiting geography review.' },
      revision: 0, createdAt: now, updatedAt: now }
    try {
      const logs = await audit()
      let insertedId
      await transaction(async session => {
        insertedId = (await table.insertOne(record, { session })).insertedId
        await recordAudit(logs, user, 'place create', record.name, '', session)
      })
      return res.status(201).json({ record: { ...record, _id: insertedId } })
    } catch (error) {
      if (error.code === 11000) throw new HttpError(409, 'This business already has a place submission.')
      throw error
    }
  }
  if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new HttpError(400, 'Refresh the place before reviewing.')
  const placeId = id(input.id)
  const current = await table.findOne({ _id: placeId })
  if (!current || current.revision !== input.revision) throw new HttpError(409, 'This place changed. Refresh before reviewing.')
  let changes
  if (input.action === 'update') {
    if (!['pending', 'changes_requested'].includes(current.status)) throw new HttpError(409, 'Only draft locations can be edited.')
    const fields = placeFields({ ...input, businessId: current.businessId?.toString() })
    if (current.businessId) permitBusinessPlaceCategory(await (await businesses()).findOne({ _id: current.businessId }), fields.category)
    changes = { ...fields, status: 'pending', updatedAt: now,
      verification: { status: 'unverified', note: 'Awaiting geography review.' } }
  } else if (input.action === 'approve' || input.action === 'reactivate') {
    if (input.action === 'reactivate' && current.status !== 'suspended') throw new HttpError(409, 'Only suspended places can be reactivated.')
    if (input.action === 'approve' && current.status === 'suspended') throw new HttpError(409, 'Use reactivation for a suspended place.')
    const business = current.businessId ? await (await businesses()).findOne({ _id: current.businessId }) : null
    changes = reviewPlace(current, business, user, input)
  } else if (['correct', 'reject', 'suspend'].includes(input.action)) {
    const allowed = input.action === 'suspend' ? ['approved'] : ['pending', 'changes_requested']
    if (!allowed.includes(current.status)) throw new HttpError(409, 'This status change is unavailable.')
    changes = { status: { correct: 'changes_requested', reject: 'rejected', suspend: 'suspended' }[input.action],
      reviewNote: textField(input.note, 'review reason', 500), reviewedAt: now, updatedAt: now }
  } else throw new HttpError(400, 'Unknown geography action.')
  const logs = await audit()
  await transaction(async session => {
    const result = await table.updateOne({ _id: placeId, revision: input.revision, status: current.status },
      { $set: changes, $inc: { revision: 1 } }, { session })
    if (!result.matchedCount) throw new HttpError(409, 'This place changed. Refresh before reviewing.')
    await recordAudit(logs, user, 'place ' + input.action, current.name, input.note || '', session)
  })
  res.status(200).json({ saved: true })
})
