import test from 'node:test'
import assert from 'node:assert/strict'
import { decodeImageBytes, publicTimelinePhoto, timelineFields } from '../src/server/timeline.js'
import handler from '../src/server/routes/timeline.js'

test('timelineFields validates year bounds, title and optional caption', () => {
  assert.deepEqual(timelineFields({ year: '1999', title: '  Quiet beach  ', caption: '  Clear coral water  ' }), {
    year: 1999,
    title: 'Quiet beach',
    caption: 'Clear coral water',
  })
  assert.deepEqual(timelineFields({ year: 2025, title: 'Crowded jetty' }), {
    year: 2025,
    title: 'Crowded jetty',
    caption: '',
  })
  for (const year of [1899, 2101, 1999.5, 'abc', '', null]) {
    assert.throws(() => timelineFields({ year, title: 'Shoreline' }), /year/)
  }
  assert.throws(() => timelineFields({ year: 1999, title: '  ' }), /title/)
  assert.throws(() => timelineFields({ year: 1999, title: 'Shoreline', caption: 'x'.repeat(401) }), /caption/)
})

test('decodeImageBytes validates PNG/JPEG/WebP signatures and size bounds', () => {
  const pngBytes = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.from('test-png')])
  const decoded = decodeImageBytes(pngBytes.toString('base64'))
  assert.equal(decoded.format, 'png')
  assert.deepEqual(decoded.bytes, pngBytes)

  assert.throws(() => decodeImageBytes('not-valid-base64!!!'), /Invalid image/)
  assert.throws(() => decodeImageBytes(Buffer.from('plain text').toString('base64')), /PNG, JPEG or WebP/)
})

test('publicTimelinePhoto formats public slide metadata without private fields', () => {
  const doc = {
    _id: '507f1f77bcf86cd799439011',
    year: 1999,
    title: 'Coral shore',
    caption: 'Early view.',
    photo: { cloudinaryPublicId: 'dweep/super-admins/timeline/abc', url: 'https://res.cloudinary.com/demo/image/upload/v1/shore.jpg', width: 1600, height: 900 },
    ownerId: 'secret-owner',
    createdAt: new Date('2026-12-02T00:00:00Z'),
  }
  assert.deepEqual(publicTimelinePhoto(doc), {
    _id: '507f1f77bcf86cd799439011',
    year: 1999,
    title: 'Coral shore',
    caption: 'Early view.',
    url: 'https://res.cloudinary.com/demo/image/upload/v1/shore.jpg',
    width: 1600,
    height: 900,
    createdAt: doc.createdAt,
  })
})

test('timeline route enforces methods and super_admin authentication before database access', async () => {
  let statusCode = 0
  let payload = null
  const res = {
    setHeader() {},
    status(code) { statusCode = code; return this },
    json(data) { payload = data; return this },
  }

  await handler({ method: 'DELETE', headers: {} }, res)
  assert.equal(statusCode, 405)
  assert.equal(payload.error, 'Method unavailable.')

  await handler({ method: 'POST', headers: { 'content-type': 'application/json' }, body: { action: 'create' } }, res)
  assert.equal(statusCode, 401)
  assert.equal(payload.error, 'Please sign in.')
})
