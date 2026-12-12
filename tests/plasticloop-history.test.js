import test from 'node:test'
import assert from 'node:assert/strict'
import { historyFields, imageBytes, publishedHistory } from '../src/server/plasticloop-history.js'
import publicApi from '../src/server/routes/plasticloop-history.js'
import adminApi from '../src/server/routes/admin-plasticloop-history.js'
import { call, post } from './api-client.js'

const fields = { year: 1998, acquisitionDate: '1998-04-12', title: 'Archival shoreline',
  description: 'A sourced island view.', source: 'Example archive', displayOrder: 2 }

test('historical metadata and image bytes reject invalid dates, slots and formats', () => {
  assert.deepEqual(historyFields(fields), fields)
  for (const invalid of [{ year: 1997 }, { acquisitionDate: '1998-02-30' }, { displayOrder: 31 }, { title: '' }, { source: '' }]) {
    assert.throws(() => historyFields({ ...fields, ...invalid }), { status: 400 })
  }
  assert.throws(() => imageBytes(Buffer.from('not an image').toString('base64')), { status: 400 })
  assert.throws(() => imageBytes('%%%'), { status: 400 })
  const jpeg = Buffer.from('ffd8ff000102', 'hex').toString('base64')
  assert.equal(imageBytes(jpeg).format, 'jpg')
})

test('published carousel returns up to 30 published entries in chronological order', async () => {
  const calls = []
  const rows = [{ displayOrder: 1 }, { displayOrder: 2 }, { displayOrder: 3 }]
  const table = { find(filter, options) { calls.push({ filter, options }); return {
    sort(order) { calls.push({ order }); return { limit(count) { calls.push({ count }); return { toArray: async () => rows } } } },
  } } }
  assert.deepEqual(await publishedHistory(table), rows)
  assert.deepEqual(calls[0].filter, { published: true, deleted: { $ne: true } })
  assert.deepEqual(calls[1].order, { year: 1, displayOrder: 1 })
  assert.equal(calls[2].count, 30)
  assert.equal(calls[0].options.projection.cloudinaryPublicId, undefined)
})

test('historical endpoints enforce method and super admin session before database access', async () => {
  assert.equal((await call(publicApi, { method: 'POST', body: {} })).code, 405)
  assert.equal((await call(adminApi)).code, 401)
  assert.equal((await post(adminApi, { action: 'create', ...fields, data: 'bad' })).code, 401)
})

test('older photos may specify only a known year without inventing an exact date', () => {
  assert.equal(historyFields({ ...fields, acquisitionDate: '' }).acquisitionDate, '')
  assert.equal(historyFields({ ...fields, acquisitionDate: undefined }).acquisitionDate, '')
  assert.equal(historyFields({ ...fields, displayOrder: 30 }).displayOrder, 30)
  assert.throws(() => historyFields({ ...fields, acquisitionDate: 123 }), { status: 400 })
  assert.throws(() => historyFields({ ...fields, year: new Date().getUTCFullYear() + 1, acquisitionDate: '' }), { status: 400 })
})
