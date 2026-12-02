import assert from 'node:assert/strict'
import test from 'node:test'
import { arrivalHeight, startArrivalFlight } from '../src/client/src/explorer/arrivalFlight.js'

test('arrival continuously descends from space to an island-scale view', () => {
  assert.ok(Math.abs(arrivalHeight(0) - 384_400_000) < 0.001)
  assert.ok(Math.abs(arrivalHeight(1) - 8_000) < 0.001)
  let previous = arrivalHeight(0)
  for (let i = 1; i <= 100; i++) {
    const height = arrivalHeight(i / 100)
    assert.ok(height < previous)
    previous = height
  }
})

test('arrival completes in 3.5 seconds, skips, and disposes without leaving navigation locked', t => {
  let callback
  let cancelled = 0
  const originalRequest = globalThis.requestAnimationFrame
  const originalCancel = globalThis.cancelAnimationFrame
  globalThis.requestAnimationFrame = fn => { callback = fn; return 1 }
  globalThis.cancelAnimationFrame = () => { cancelled++ }
  t.after(() => {
    if (originalRequest) globalThis.requestAnimationFrame = originalRequest
    else delete globalThis.requestAnimationFrame
    if (originalCancel) globalThis.cancelAnimationFrame = originalCancel
    else delete globalThis.cancelAnimationFrame
  })
  let view
  let completions = 0
  const controller = { enableInputs: true }
  const viewer = {
    camera: { setView: value => { view = value } },
    scene: { screenSpaceCameraController: controller, requestRender() {} },
    isDestroyed: () => false,
  }
  const Cesium = { Cartesian3: { fromDegrees: (...position) => position } }
  const start = options => startArrivalFlight(viewer, Cesium, { onComplete: () => completions++, ...options })
  start()
  assert.equal(controller.enableInputs, false)
  callback(100)
  callback(1_850)
  assert.ok(view.destination[2] < 384_400_000 && view.destination[2] > 8_000)
  callback(3_599)
  assert.equal(completions, 0)
  assert.equal(controller.enableInputs, false)
  callback(3_600)
  assert.equal(view.destination[2], 8_000)
  assert.deepEqual(view.destination.slice(0, 2), [92.3226, 20.6275])
  assert.equal(controller.enableInputs, true)
  assert.equal(completions, 1)
  const skipped = start()
  skipped.skip()
  skipped.skip()
  assert.equal(completions, 2)
  assert.equal(view.destination[2], 8_000)
  const disposed = start()
  disposed.dispose()
  callback(15_000)
  assert.equal(completions, 2)
  assert.equal(controller.enableInputs, true)
  start({ reducedMotion: true })
  assert.equal(view.destination[2], 8_000)
  assert.equal(completions, 3)
  assert.ok(cancelled >= 4)
})
