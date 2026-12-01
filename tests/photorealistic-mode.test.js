import test from 'node:test'
import assert from 'node:assert/strict'
import { createPhotorealisticMode } from '../src/client/src/explorer/photorealisticMode.js'
import { describeProviderError } from '../src/client/src/explorer/providerError.js'

function event() {
  const listeners = new Set()
  return {
    addEventListener(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    raise(value) { for (const fn of [...listeners]) fn(value) },
    get size() { return listeners.size },
  }
}

function setup(loader, endpoint = async () => ({ ion: true })) {
  const primitives = new Set()
  const viewer = {
    isDestroyed: () => false,
    scene: {
      globe: { show: true },
      primitives: { add(value) { primitives.add(value); return value }, remove(value) { primitives.delete(value); value.destroy() } },
      requestRender() {},
    },
  }
  const statuses = []
  const Cesium = {
    IonResource: { fromAssetId: async (id, options) => {
      assert.equal(id, 2275207)
      assert.equal(options.accessToken, 'test-token')
      return endpoint()
    } },
    Cesium3DTileset: { fromUrl: loader },
  }
  const controller = createPhotorealisticMode(viewer, Cesium, 'test-token', value => statuses.push(value))
  return { viewer, primitives, statuses, controller }
}

test('optional tiles replace the globe only after loading, retain attribution, and restore the base map', async () => {
  let options, destroyed = 0
  const tiles = { tileFailed: event(), tileVisible: event(), destroy() { destroyed++ } }
  const { viewer, primitives, statuses, controller } = setup(async (resource, settings) => {
    assert.equal(resource.ion, true)
    options = settings
    return tiles
  })
  await controller.enable()
  assert.equal(options.showCreditsOnScreen, true)
  assert.equal(viewer.scene.globe.show, false)
  assert.equal(primitives.size, 1)
  tiles.tileVisible.raise()
  assert.match(statuses.at(-1).message, /coverage unverified/)
  controller.disable()
  assert.equal(viewer.scene.globe.show, true)
  assert.equal(primitives.size, 0)
  assert.equal(destroyed, 1)
  assert.equal(tiles.tileFailed.size, 0)
  controller.destroy()
})

test('asset failure keeps the current map visible; tile failure restores it', async () => {
  const denied = setup(async () => { throw new Error('unexpected tileset call') }, async () => { throw { statusCode: 401, response: { code: 'INVALID_TOKEN' } } })
  await denied.controller.enable()
  assert.equal(denied.viewer.scene.globe.show, true)
  assert.match(denied.statuses.at(-1).message, /HTTP 401 · INVALID_TOKEN/)
  assert.doesNotMatch(denied.statuses.at(-1).message, /undefined/)
  denied.controller.destroy()

  const tiles = { tileFailed: event(), tileVisible: event(), destroy() {} }
  const failed = setup(async () => tiles)
  await failed.controller.enable()
  tiles.tileFailed.raise({ message: 'tile HTTP 404' })
  assert.equal(failed.viewer.scene.globe.show, true)
  assert.equal(failed.primitives.size, 0)
  assert.match(failed.statuses.at(-1).message, /tile HTTP 404/)
  failed.controller.destroy()
})

test('late loading cannot activate after cancellation', async () => {
  let finish, destroyed = 0
  const probe = setup(() => new Promise(resolve => { finish = resolve }))
  const pending = probe.controller.enable()
  await new Promise(resolve => setImmediate(resolve))
  probe.controller.disable()
  finish({ destroy() { destroyed++ } })
  await pending
  assert.equal(destroyed, 1)
  assert.equal(probe.viewer.scene.globe.show, true)
  assert.equal(probe.primitives.size, 0)
  probe.controller.destroy()
})

test('structured failures omit credentials and never render undefined', () => {
  assert.equal(describeProviderError({ statusCode: 403, response: '{"code":"ASSET_FORBIDDEN"}' }), 'HTTP 403 · ASSET_FORBIDDEN')
  assert.equal(describeProviderError({ message: 'https://api.cesium.com/?access_token=secret' }), 'Unknown provider error (see network status)')
  assert.equal(describeProviderError(undefined), 'Unknown provider error (see network status)')
})
