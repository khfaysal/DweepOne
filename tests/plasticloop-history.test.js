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
  for (const invalid of [{ year: 1997 }, { acquisitionDate: '1998-02-30' }, { displayOrder: 31 }, { title: '' }, { source: 'x'.repeat(301) }]) {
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
  assert.deepEqual(calls[1].order, { year: 1, acquisitionDate: 1, displayOrder: 1 })
  assert.equal(calls[2].count, 30)
  assert.equal(calls[0].options.projection.cloudinaryPublicId, undefined)
})

test('historical endpoints enforce method and super admin session before database access', async () => {
  assert.equal((await call(publicApi, { method: 'POST', body: {} })).code, 405)
  assert.equal((await call(adminApi)).code, 401)
  assert.equal((await post(adminApi, { action: 'create', ...fields, data: 'bad' })).code, 401)
  assert.equal((await post(adminApi, { action: 'upload-publish', title: 'Island', data: 'bad' })).code, 401)
})

test('older photos may specify only a known year without inventing an exact date', () => {
  assert.equal(historyFields({ ...fields, acquisitionDate: '' }).acquisitionDate, '')
  assert.equal(historyFields({ ...fields, acquisitionDate: undefined }).acquisitionDate, '')
  assert.equal(historyFields({ ...fields, displayOrder: 30 }).displayOrder, 30)
  assert.throws(() => historyFields({ ...fields, acquisitionDate: 123 }), { status: 400 })
  assert.throws(() => historyFields({ ...fields, year: new Date().getUTCFullYear() + 1, acquisitionDate: '' }), { status: 400 })
})

test('simple photo publishing allocates a free slot without inventing historical metadata', async () => {
  const { publishCarouselPhoto } = await import('../src/server/plasticloop-history.js')
  let saved
  const table = { find: () => ({ toArray: async () => [{ displayOrder: 1 }] }), insertOne: async entry => { saved = entry; return { insertedId: 'photo-id' } } }
  const media = { upload: async () => ({ url: 'https://example.invalid/photo.jpg', cloudinaryPublicId: 'asset' }), cleanup: async () => assert.fail('No cleanup on success') }
  const entry = await publishCarouselPhoto(table, { title: ' Island memories ', data: Buffer.from('ffd8ff000102', 'hex').toString('base64') }, media)
  assert.equal(entry.published, true)
  assert.equal(saved.displayOrder, 2)
  assert.equal(saved.title, 'Island memories')
  assert.equal(saved.description, saved.title)
  assert.equal(saved.year, null)
  assert.equal(saved.source, '')
  assert.deepEqual(historyFields(saved), { title: saved.title, description: saved.title, year: null, source: '', acquisitionDate: '', displayOrder: 2 })
})

test('simple publishing rejects full carousels before upload and cleans up on a concurrent slot conflict', async () => {
  const { publishCarouselPhoto } = await import('../src/server/plasticloop-history.js')
  const input = { title: 'Island memories', data: Buffer.from('ffd8ff000102', 'hex').toString('base64') }
  let uploads = 0, cleaned
  const media = { upload: async () => { uploads++; return { cloudinaryPublicId: 'asset' } }, cleanup: async id => { cleaned = id } }
  const full = { find: () => ({ toArray: async () => Array.from({ length: 30 }, (_, i) => ({ displayOrder: i + 1 })) }) }
  await assert.rejects(publishCarouselPhoto(full, input, media), { status: 409 })
  assert.equal(uploads, 0)
  const conflict = { find: () => ({ toArray: async () => [] }), insertOne: async () => { throw Object.assign(new Error('Duplicate'), { code: 11000 }) } }
  await assert.rejects(publishCarouselPhoto(conflict, input, media), { status: 409 })
  assert.equal(cleaned, 'asset')
  await assert.rejects(publishCarouselPhoto(conflict, { ...input, title: '' }, media), { status: 400 })
  await assert.rejects(publishCarouselPhoto(conflict, { ...input, data: 'bad' }, media), { status: 400 })
  assert.equal(uploads, 1)
})


test('photo month is stored without an invented day and validated before upload', async () => {
  const { publishCarouselPhoto } = await import('../src/server/plasticloop-history.js')
  const { historyPhotoDate } = await import('../src/shared/island-history.js')
  let uploads = 0
  const table = { find: () => ({ toArray: async () => [] }), insertOne: async () => ({ insertedId: 'photo' }) }
  const media = { upload: async () => { uploads++; return { url: 'https://example.invalid/photo.jpg' } }, cleanup: async () => {} }
  const input = { title: 'Island', acquisitionDate: '1998-04', data: Buffer.from('ffd8ff000102', 'hex').toString('base64') }
  const entry = await publishCarouselPhoto(table, input, media)
  assert.equal(entry.year, 1998)
  assert.equal(entry.acquisitionDate, '1998-04')
  assert.equal(historyPhotoDate(entry), 'April 1998')
  assert.equal(historyFields(entry).acquisitionDate, '1998-04')
  assert.equal(historyPhotoDate({ year: 1990 }), '1990')
  assert.equal(historyPhotoDate(fields), '1998-04-12')
  for (const acquisitionDate of ['1998-00', '1998-13', '1849-12', '9999-01', '1998-04-12', 1998]) {
    await assert.rejects(publishCarouselPhoto(table, { ...input, acquisitionDate }, media), { status: 400 })
  }
  assert.equal(uploads, 1)
})


test('compact photo edits preserve publication metadata, exact dates and credits', async () => {
  const { historyEditFields } = await import('../src/shared/island-history.js')
  const entry = { ...fields, published: true, revision: 3, url: 'https://example.invalid/photo.jpg' }
  const changed = historyEditFields(entry, { title: 'New tagline', acquisitionDate: '1998-04' })
  assert.equal(changed.acquisitionDate, '1998-04-12')
  assert.equal(changed.description, fields.description)
  assert.equal(changed.source, fields.source)
  assert.equal(changed.displayOrder, fields.displayOrder)
  assert.equal(changed.published, undefined)
  assert.equal(changed.url, undefined)
  assert.equal(historyFields(changed).title, 'New tagline')
  const month = historyEditFields(entry, { title: entry.title, acquisitionDate: '2001-05' })
  assert.equal(month.year, 2001)
  assert.equal(historyFields(month).acquisitionDate, '2001-05')
  const undated = historyEditFields(entry, { title: entry.title, acquisitionDate: '' })
  assert.equal(historyFields(undated).year, null)
  const yearOnly = historyEditFields({ ...entry, acquisitionDate: '' }, { title: entry.title, acquisitionDate: '' })
  assert.equal(yearOnly.year, 1998)
  const simple = historyEditFields({ ...entry, description: entry.title }, { title: 'New tagline', acquisitionDate: '1998-04' })
  assert.equal(simple.description, 'New tagline')
})


test('photo credits are saved on upload and can be edited or cleared', async () => {
  const { publishCarouselPhoto } = await import('../src/server/plasticloop-history.js')
  const { historyEditFields } = await import('../src/shared/island-history.js')
  let uploads = 0
  const table = { find: () => ({ toArray: async () => [] }), insertOne: async () => ({ insertedId: 'photo' }) }
  const media = { upload: async () => { uploads++; return { url: 'https://example.invalid/photo.jpg' } }, cleanup: async () => {} }
  const input = { title: 'Island', source: '  Family archive  ', data: Buffer.from('ffd8ff000102', 'hex').toString('base64') }
  const entry = await publishCarouselPhoto(table, input, media)
  assert.equal(entry.source, 'Family archive')
  const edited = historyEditFields(entry, { title: entry.title, acquisitionDate: '', source: 'Photographer credit' })
  assert.equal(historyFields(edited).source, 'Photographer credit')
  assert.equal(historyFields({ ...edited, source: '' }).source, '')
  assert.equal(historyEditFields(entry, { title: entry.title, acquisitionDate: '', source: '' }).source, '')
  await assert.rejects(publishCarouselPhoto(table, { ...input, source: 'x'.repeat(301) }, media), { status: 400 })
  assert.equal(uploads, 1)
})
