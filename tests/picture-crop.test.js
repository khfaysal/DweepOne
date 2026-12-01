import test from 'node:test'
import assert from 'node:assert/strict'
import { cropArea } from '../src/shared/panels/picture-crop.js'

test('portrait and landscape images crop centrally without distortion', () => {
  assert.deepEqual(cropArea(1200, 800), { x: 200, y: 0, size: 800 })
  assert.deepEqual(cropArea(800, 1200), { x: 0, y: 200, size: 800 })
  assert.deepEqual(cropArea(800, 800), { x: 0, y: 0, size: 800 })
})
test('zoom and position remain inside source image boundaries', () => {
  assert.deepEqual(cropArea(1200, 800, 2, 100, 100), { x: 800, y: 400, size: 400 })
  assert.deepEqual(cropArea(1200, 800, 1, -30, 200), { x: 0, y: 0, size: 800 })
  for (const [w, h] of [[1, 1], [4000, 30], [30, 4000]]) {
    for (const zoom of [1, 2, 4]) {
      const area = cropArea(w, h, zoom, 100, 100)
      assert.ok(area.x >= 0 && area.y >= 0 && area.x + area.size <= w && area.y + area.size <= h)
    }
  }
  assert.throws(() => cropArea(0, 100))
})

test('client profile-picture endpoints require authentication', async () => {
  const { default: auth } = await import('../src/server/routes/auth.js')
  const { call, post } = await import('./api-client.js')
  assert.equal((await call(auth, { query: { view: 'profile' } })).code, 401)
  assert.equal((await post(auth, { action: 'profilePhoto', data: 'fake', userId: 'another-user' })).code, 401)
})
