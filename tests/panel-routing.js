import assert from 'node:assert/strict'
import test from 'node:test'
import { readdir } from 'node:fs/promises'
import { preview } from 'vite'

test('built panels serve direct links, panel assets and the shared API on one origin', async t => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  t.after(() => server.close())
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  for (const [base, title, routes] of [
    ['/', "Dweep One — Saint Martin's Island", ['/']],
    ['/vendor/', 'Dweep One — Vendor', ['/vendor', '/vendor/', '/vendor/dashboard', '/vendor/register']],
    ['/admin/', 'Dweep One — Super Admin', ['/admin', '/admin/', '/admin/dashboard?view=team']],
  ]) {
    for (const path of routes) {
      const response = await fetch(origin + path)
      assert.equal(response.status, 200, path)
      const html = await response.text()
      assert.ok(html.includes('<title>' + title + '</title>'), path)
      const assets = Array.from(html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g), match => match[1])
      assert.ok(assets.some(path => path.endsWith('.js')))
      assert.ok(assets.some(path => path.endsWith('.css')))
      for (const asset of assets) {
        assert.ok(asset.startsWith(base + 'assets/'), asset)
        const result = await fetch(origin + asset)
        assert.equal(result.status, 200, asset)
        assert.match(result.headers.get('content-type'), /javascript|css/, asset)
      }
    }
  }
  const auth = await fetch(origin + '/api/auth')
  const assets = await readdir(new URL('../dist/assets/', import.meta.url))
  const panoramas = assets.filter(asset => /^panorama-demo-.*\.jpg$/.test(asset))
  assert.equal(panoramas.length, 5)
  const tourAssets = panoramas.map(name => [name, /image\/jpeg/])
  for (const [pattern, type] of [[/^pannellum-.*\.js$/, /javascript/], [/^pannellum-.*\.css$/, /text\/css/]]) {
    const name = assets.find(asset => pattern.test(asset))
    assert.ok(name, `Missing panorama build asset ${pattern}`)
    tourAssets.push([name, type])
  }
  for (const [name, type] of tourAssets) {
    const asset = await fetch(`${origin}/assets/${name}`)
    assert.equal(asset.status, 200)
    assert.match(asset.headers.get('content-type'), type)
    await asset.arrayBuffer()
  }
  assert.deepEqual(await auth.json(), { user: null })
  for (const path of ['/api/admin-travel-notices', '/api/admin', '/api/vendor', '/api/businesses', '/api/vendor-places', '/api/admin-places', '/api/admin-waste-map', '/api/table-reservations?view=vendor', '/api/table-reservations?view=mine', '/api/service-requests?view=vendor', '/api/service-requests?view=mine']) {
    const response = await fetch(origin + path)
    assert.equal(response.status, 401, path)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await response.json(), { error: 'Please sign in.' })
  }
  const invalidPlace = await fetch(origin + '/api/places?id=invalid')
  assert.equal(invalidPlace.status, 400)
  assert.deepEqual(await invalidPlace.json(), { error: 'Invalid record ID.' })
  assert.equal((await fetch(origin + '/api/waste-map', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 405)
  for (const path of ['/vendor/assets/missing.js', '/admin/assets/missing.css', '/api/missing']) {
    assert.equal((await fetch(origin + path)).status, 404, path)
  }
})
