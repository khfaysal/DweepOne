import test from 'node:test'
import assert from 'node:assert/strict'
import { Writable } from 'node:stream'
import { v2 as cloudinary } from 'cloudinary'
import { uploadAsset } from '../src/server/images.js'

const keys = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
const bytes = Buffer.from('89504e470d0a1a0a', 'hex')
const upload = () => uploadAsset(bytes, 'png', 'Test', 'dweep/test/photo', 'dweep/test')

test('image upload errors distinguish configuration, credentials and provider failures without leaking secrets', async t => {
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]))
  t.after(() => { for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key] } })
  for (const key of keys) process.env[key] = 'test-only'
  t.mock.method(console, 'error', () => {})
  for (const key of keys) {
    process.env[key] = ' '
    await assert.rejects(upload(), error => error.status === 503 && /not configured/.test(error.message))
    process.env[key] = 'test-only'
  }
  for (const [status, expected, text] of [[401, 503, /authentication/], [403, 503, /authentication/], [429, 503, /capacity/], [500, 502, /could not complete/]]) {
    const mocked = t.mock.method(cloudinary.uploader, 'upload_stream', (_, done) => new Writable({ write(chunk, encoding, next) { next() }, final(next) { done({ http_code: status, message: 'PRIVATE_PROVIDER_DETAIL' }); next() } }))
    await assert.rejects(upload(), error => error.status === expected && text.test(error.message) && !error.message.includes('PRIVATE_PROVIDER_DETAIL'))
    mocked.mock.restore()
  }
})

test('successful uploads retain their metadata and malformed provider responses are rejected', async t => {
  const previous = Object.fromEntries(keys.map(key => [key, process.env[key]]))
  t.after(() => { for (const key of keys) { if (previous[key] === undefined) delete process.env[key]; else process.env[key] = previous[key] } })
  for (const key of keys) process.env[key] = 'test-only'
  let result = { public_id: 'dweep/test/photo', secure_url: 'https://res.cloudinary.com/test/photo.png', width: 1, height: 1 }
  t.mock.method(cloudinary.uploader, 'upload_stream', (_, done) => new Writable({ write(chunk, encoding, next) { next() }, final(next) { done(null, result); next() } }))
  assert.deepEqual(await upload(), { cloudinaryPublicId: result.public_id, url: result.secure_url, width: 1, height: 1 })
  result = null
  await assert.rejects(upload(), error => error.status === 502 && /invalid upload response/.test(error.message))
})
