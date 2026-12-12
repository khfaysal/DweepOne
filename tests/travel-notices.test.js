import test from 'node:test'
import assert from 'node:assert/strict'
import { noticeFields, publishedNotices, saveNotice } from '../src/server/travel-notices.js'
import publicApi from '../src/server/routes/travel-notices.js'
import adminApi from '../src/server/routes/admin-travel-notices.js'
import deployedApi from '../api/admin.js'
import { call, post } from './api-client.js'

const fields = { title: 'Operator update', body: 'Confirm your departure with the operator.', source: 'Island desk', sourceUrl: 'https://example.com/update', priority: 'important' }

test('notice validation requires bounded text, known priorities and safe source links', () => {
  assert.deepEqual(noticeFields(fields), fields)
  for (const invalid of [{ title: '' }, { body: ' ' }, { body: 'a'.repeat(5001) }, { source: '' }, { priority: 'critical' }, { sourceUrl: 'javascript:alert(1)' }, { sourceUrl: 'https://user:pass@example.com' }, { sourceUrl: 'invalid' }]) {
    assert.throws(() => noticeFields({ ...fields, ...invalid }), { status: 400 })
  }
  assert.equal(noticeFields({ ...fields, sourceUrl: '' }).sourceUrl, '')
})

test('public board selects only published, nondeleted notices with public fields', async () => {
  let query, projection, order
  const table = { find(filter, options) { query = filter; projection = options.projection; return { sort(value) { order = value; return { toArray: async () => [fields] } } } } }
  assert.deepEqual(await publishedNotices(table), [fields])
  assert.deepEqual(query, { published: true, deleted: { $ne: true } })
  assert.deepEqual(order, { updatedAt: -1, _id: -1 })
  assert.equal(projection.revision, undefined)
  assert.equal(projection.body, 1)
})

test('draft, publish, edit, unpublish and delete preserve revision protection', async () => {
  let record
  const id = '123456789012345678901234'
  const table = {
    async insertOne(value) { record = { ...value, _id: id }; return { insertedId: id } },
    async updateOne(filter, update) {
      if (record.deleted || filter._id.toString() !== record._id || filter.revision !== record.revision) return { matchedCount: 0 }
      Object.assign(record, update.$set); record.revision += update.$inc.revision
      return { matchedCount: 1 }
    },
  }
  await saveNotice(table, { ...fields, action: 'create', published: true })
  assert.equal(record.published, false)
  await saveNotice(table, { id, revision: 0, action: 'publish' })
  assert.equal(record.published, true)
  await assert.rejects(saveNotice(table, { id, revision: 0, action: 'unpublish' }), { status: 409 })
  await saveNotice(table, { ...fields, title: 'Updated', id, revision: 1, action: 'save' })
  assert.equal(record.title, 'Updated')
  assert.equal(record.published, true)
  await saveNotice(table, { id, revision: 2, action: 'unpublish' })
  assert.equal(record.published, false)
  await saveNotice(table, { id, revision: 3, action: 'delete' })
  assert.equal(record.deleted, true)
  await assert.rejects(saveNotice(table, { id, revision: 4, action: 'publish' }), { status: 409 })
  await assert.rejects(saveNotice(table, { id: 'bad', revision: 0, action: 'save' }), { status: 400 })
  await assert.rejects(saveNotice(table, { id, revision: -1, action: 'delete' }), { status: 400 })
})

test('public endpoint is read only; both admin entry points require authentication', async () => {
  assert.equal((await post(publicApi, fields)).code, 405)
  assert.equal((await call(adminApi)).code, 401)
  assert.equal((await post(adminApi, { ...fields, action: 'create' })).code, 401)
  assert.equal((await call(deployedApi, { query: { travelNotices: 'manage' } })).code, 401)
  assert.equal((await call(deployedApi, { method: 'POST', body: fields, query: { travelNotices: 'public' } })).code, 405)
})

test('anonymous readers receive published notices through the deployed public route', async t => {
  const { MongoClient } = await import('mongodb')
  const { closeDatabase } = await import('../src/server/database.js')
  const previous = { uri: process.env.MONGODB_URI, database: process.env.MONGODB_DATABASE }
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017'
  process.env.MONGODB_DATABASE = 'notice_route_mock'
  t.after(async () => {
    await closeDatabase()
    for (const [key, value] of [['MONGODB_URI', previous.uri], ['MONGODB_DATABASE', previous.database]]) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })
  t.mock.method(MongoClient.prototype, 'db', () => ({ collection(name) {
    assert.equal(name, 'travelNotices')
    return { createIndexes: async () => [], find(filter) {
      assert.deepEqual(filter, { published: true, deleted: { $ne: true } })
      return { sort: () => ({ toArray: async () => [fields] }) }
    } }
  } }))
  const response = await call(deployedApi, { query: { travelNotices: 'public' } })
  assert.equal(response.code, 200)
  assert.deepEqual(response.body.notices, [fields])
  assert.equal(response.headers['Cache-Control'], 'no-store')
})
