import { randomUUID } from 'node:crypto'
import { ObjectId } from 'mongodb'
import { HttpError, textField } from './http.js'
import { wasteReports } from './wasteMap.js'
import { imageBytes } from './plasticloop-history.js'
import { uploadAsset, destroyWasteReportAsset } from './images.js'
import { wasteTransitions } from '../shared/waste-status.js'

function permit(user) {
  if (user?.role !== 'super_admin' || user.access !== 'owner') throw new HttpError(403, 'Super Admin owner access required.')
}

async function currentReport(user, input, table) {
  permit(user)
  if (typeof input?.reportId !== 'string' || !ObjectId.isValid(input.reportId)) throw new HttpError(400, 'Choose a valid report.')
  if (!Number.isSafeInteger(input.revision) || input.revision < 0) throw new HttpError(400, 'Refresh the report before saving.')
  const report = await table.findOne({ _id: new ObjectId(input.reportId) })
  if (!report) throw new HttpError(404, 'Waste report not found.')
  if ((report.revision || 0) !== input.revision) throw new HttpError(409, 'Report changed. Refresh and retry.')
  return report
}

function revisionFilter(report) {
  return { _id: report._id, status: report.status, ...(report.revision === undefined
    ? { revision: { $exists: false } } : { revision: report.revision }) }
}

export async function changeWasteStatus(user, input, table = null) {
  permit(user)
  table ||= await wasteReports()
  const report = await currentReport(user, input, table)
  if (!wasteTransitions[report.status]?.includes(input.status)) throw new HttpError(400, 'This status transition is not allowed.')
  const remarks = textField(input.remarks, 'admin remarks', 1500)
  if (input.status === 'completed' && !report.cleanupPhotos?.length) throw new HttpError(400, 'Upload an after-cleanup photo before confirming cleanup.')
  const at = new Date()
  const changes = { status: input.status, remarks, updatedAt: at, statusChangedAt: at,
    ...(input.status === 'completed' ? { cleanedAt: at, confirmedBy: user.id } : {}) }
  const result = await table.updateOne(revisionFilter(report), { $set: changes, $inc: { revision: 1 },
    $push: { statusHistory: { from: report.status, status: input.status, remarks, at, actorId: user.id } } })
  if (!result.matchedCount) throw new HttpError(409, 'Report changed. Refresh and retry.')
  return { saved: true }
}

export async function uploadCleanupPhoto(user, input, table = null, media = { upload: uploadAsset, cleanup: destroyWasteReportAsset }) {
  permit(user)
  table ||= await wasteReports()
  const report = await currentReport(user, input, table)
  if (report.status !== 'in_progress') throw new HttpError(400, 'Start cleanup before adding after-cleanup photos.')
  if ((report.cleanupPhotos?.length || 0) >= 3) throw new HttpError(400, 'At most three after-cleanup photos are allowed.')
  const { bytes, format } = imageBytes(input.data)
  const folder = `dweep/plasticloop/reports/${report._id}`
  const photo = await media.upload(bytes, format, 'After-cleanup photo', `${folder}/${randomUUID()}`, folder)
  const at = new Date()
  try {
    const result = await table.updateOne(revisionFilter(report), { $push: { cleanupPhotos: { ...photo, uploadedAt: at, uploadedBy: user.id } },
      $set: { updatedAt: at }, $inc: { revision: 1 } })
    if (!result.matchedCount) throw new HttpError(409, 'Report changed. Refresh and retry.')
  } catch (error) {
    try { await media.cleanup(photo.cloudinaryPublicId) } catch { console.error('Cleanup photo asset removal failed', { provider: 'cloudinary' }) }
    throw error
  }
  return { saved: true }
}
