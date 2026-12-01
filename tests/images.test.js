import test from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/images.js'
import { metadata, formatOf, maxBytes } from '../src/server/images.js'

test('accepts decorative alt text and bounds editable metadata', () => {
  assert.deepEqual(metadata({ altText: '', url: 'ignored' }, true), { altText: '' })
  assert.throws(() => metadata({ name: ' ' }, true))
  assert.throws(() => metadata({ category: { $gt: '' } }, true))
  assert.throws(() => metadata({ altText: 'x'.repeat(501) }, true))
})

test('recognizes supported headers and rejects oversized or unsupported files', () => {
  assert.equal(formatOf(Buffer.from('89504e470d0a1a0a', 'hex')), 'png')
  assert.throws(() => formatOf(Buffer.from('<svg/>')))
  assert.throws(() => formatOf(Buffer.alloc(maxBytes + 1)))
})

test('rejects malformed requests before accessing external services', async () => {
  process.env.IMAGE_ADMIN_TOKEN = 'unit-test-only'
  const admin = { authorization: 'Bearer unit-test-only', 'content-type': 'application/json' }
  for (const [method, headers, query, body, expected] of [
    ['PUT', {}, {}, null, 405], ['DELETE', {}, {}, null, 401],
    ['GET', {}, { id: { $ne: 1 } }, null, 400],
    ['PATCH', admin, {}, {}, 400], ['POST', { ...admin, 'content-type': 'text/plain' }, {}, {}, 415],
    ['POST', admin, {}, { data: '!!!' }, 400],
  ]) {
    const res = { setHeader() {}, end() {}, json() {}, status(code) { this.code = code; return this } }
    await handler({ method, headers, query, body }, res)
    assert.equal(res.code, expected)
  }
})
