import assert from 'node:assert/strict'
import test from 'node:test'
import { ObjectId } from 'mongodb'
import { changeWasteStatus, uploadCleanupPhoto } from '../src/server/waste-cleanup.js'
import { preciseWasteMap } from '../src/server/wasteMap.js'
import adminApi from '../src/server/routes/admin-waste-map.js'
import plasticloop from '../api/plasticloop.js'
import { call } from './api-client.js'

const owner = { role: 'super_admin', access: 'owner', id: '507f1f77bcf86cd799439011' }
const reportId = '507f1f77bcf86cd799439012'
const data = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64')

function fixture(patch = {}) {
  let row = { _id: new ObjectId(reportId), status: 'pending', reporterName: 'Legacy reporter', ...patch }
  return {
    get row() { return row },
    table: {
      findOne: async () => ({ ...row }),
      updateOne: async (filter, update) => {
        if (filter.status !== row.status || (typeof filter.revision === 'object'
          ? row.revision !== undefined : row.revision !== filter.revision)) return { matchedCount: 0 }
        row = { ...row, ...update.$set, revision: (row.revision || 0) + (update.$inc?.revision || 0) }
        for (const [field, entry] of Object.entries(update.$push || {})) row[field] = [...(row[field] || []), entry]
        return { matchedCount: 1 }
      },
    },
  }
}

test('cleanup follows the lifecycle, preserves legacy data and records admin history', async () => {
  const f = fixture()
  const change = status => changeWasteStatus(owner, { reportId, revision: f.row.revision || 0, status, remarks: `Admin recorded ${status}` }, f.table)
  await assert.rejects(change('completed'), { status: 400 })
  await change('approved')
  assert.equal(f.row.reporterName, 'Legacy reporter')
  assert.equal(f.row.review, undefined) // Workflow approval does not publish location data.
  await change('in_progress')
  await assert.rejects(change('completed'), { status: 400 })
  await assert.rejects(changeWasteStatus(owner, { reportId, revision: 0, status: 'rejected', remarks: 'Stale' }, f.table), { status: 409 })
  await assert.rejects(changeWasteStatus(owner, { reportId, revision: 2, status: 'rejected', remarks: '' }, f.table), { status: 400 })
  f.row.cleanupPhotos = [{ url: 'https://res.cloudinary.com/demo/image/upload/clean.png' }]
  await change('completed')
  assert.equal(f.row.status, 'completed')
  assert.equal(f.row.confirmedBy, owner.id)
  assert.ok(f.row.cleanedAt instanceof Date)
  assert.deepEqual(f.row.statusHistory.map(entry => entry.status), ['approved', 'in_progress', 'completed'])
  assert.ok(f.row.statusHistory.every(entry => entry.at instanceof Date && entry.actorId === owner.id && entry.remarks))
  await assert.rejects(change('rejected'), { status: 400 })
})

test('rejection is supported before completion and remains terminal', async () => {
  for (const status of ['pending', 'approved', 'in_progress']) {
    const f = fixture({ status })
    await changeWasteStatus(owner, { reportId, revision: 0, status: 'rejected', remarks: 'Unable to validate this report.' }, f.table)
    assert.equal(f.row.status, 'rejected')
    await assert.rejects(changeWasteStatus(owner, { reportId, revision: 1, status: 'approved', remarks: 'Retry' }, f.table), { status: 400 })
  }
})

test('competing admin transitions record exactly one decision', async () => {
  const f = fixture({ revision: 0 })
  const input = { reportId, revision: 0, remarks: 'Reviewed by admin' }
  const results = await Promise.allSettled([
    changeWasteStatus(owner, { ...input, status: 'approved' }, f.table),
    changeWasteStatus(owner, { ...input, status: 'rejected' }, f.table),
  ])
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1)
  assert.equal(results.find(result => result.status === 'rejected').reason.status, 409)
  assert.equal(f.row.statusHistory.length, 1)
})

test('only Super Admin owners can change status or upload cleanup evidence', async () => {
  for (const user of [null, { role: 'customer' }, { role: 'vendor' }, { role: 'super_admin', access: 'collector' }, { role: 'super_admin', access: 'reviewer' }]) {
    await assert.rejects(changeWasteStatus(user, {}), { status: 403 })
    await assert.rejects(uploadCleanupPhoto(user, {}), { status: 403 })
  }
  for (const action of ['status', 'cleanup-photo']) {
    assert.equal((await call(adminApi, { method: 'POST', body: { action } })).code, 401)
    assert.equal((await call(plasticloop, { method: 'POST', query: { plasticloopRoute: 'admin-waste-map' }, body: { action } })).code, 401)
  }
})

test('cleanup uploads validate images, limit photo count and remove assets on a racing update', async () => {
  const f = fixture({ status: 'in_progress' })
  let uploads = 0
  const cleaned = []
  const media = {
    upload: async (_bytes, format, _name, publicId) => {
      uploads++
      assert.equal(format, 'png')
      assert.match(publicId, /^dweep\/plasticloop\/reports\//)
      return { cloudinaryPublicId: publicId, url: 'https://res.cloudinary.com/demo/clean.png', width: 20, height: 20 }
    }, cleanup: async publicId => cleaned.push(publicId),
  }
  const input = () => ({ reportId, revision: f.row.revision || 0, data })
  await assert.rejects(uploadCleanupPhoto(owner, { ...input(), data: 'invalid' }, f.table, media), { status: 400 })
  await assert.rejects(uploadCleanupPhoto(owner, input(), fixture().table, media), { status: 400 })
  for (let i = 0; i < 3; i++) await uploadCleanupPhoto(owner, input(), f.table, media)
  assert.equal(f.row.cleanupPhotos.length, 3)
  assert.equal(f.row.cleanupPhotos[0].uploadedBy, owner.id)
  await assert.rejects(uploadCleanupPhoto(owner, input(), f.table, media), { status: 400 })
  assert.equal(uploads, 3)
  const race = fixture({ status: 'in_progress' })
  race.table.updateOne = async () => ({ matchedCount: 0 })
  await assert.rejects(uploadCleanupPhoto(owner, { reportId, revision: 0, data }, race.table, media), { status: 409 })
  assert.equal(cleaned.length, 1)
  const failure = { ...media, upload: async () => { throw new Error('Provider unavailable') } }
  await assert.rejects(uploadCleanupPhoto(owner, { reportId, revision: 0, data }, race.table, failure), /Provider unavailable/)
})

test('admin reads include all statuses and cleanup evidence; collectors remain scoped', async () => {
  let condition, projection
  const table = { find: (filter, options) => {
    condition = filter; projection = options.projection
    return { sort: () => ({ limit: () => ({ toArray: async () => [] }) }) }
  } }
  await preciseWasteMap(owner, table)
  assert.ok(condition.status.$in.includes('rejected'))
  assert.ok(condition.status.$in.includes('in_progress'))
  for (const key of ['photos', 'cleanupPhotos', 'remarks', 'statusHistory', 'revision']) assert.equal(projection[key], 1)
  await preciseWasteMap({ ...owner, access: 'collector' }, table)
  assert.equal(condition.assignedCollectorId, owner.id)
})
