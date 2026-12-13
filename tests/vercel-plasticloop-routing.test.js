import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile, readdir } from 'node:fs/promises'
import plasticloop from '../api/plasticloop.js'
import { call } from './api-client.js'

const endpoints = ['waste-map', 'waste-reports', 'admin-waste-map', 'plasticloop-history', 'admin-plasticloop-history']

test('Hobby deployment groups PlasticLoop routes without changing their public URLs or permission boundaries', async () => {
  const files = (await readdir('api')).filter(name => name.endsWith('.js'))
  assert.ok(files.length <= 12, `${files.length} API functions exceed the Vercel Hobby limit`)
  const config = JSON.parse(await readFile('vercel.json', 'utf8'))
  for (const route of endpoints) {
    assert.ok(config.rewrites.some(rule => rule.source === `/api/${route}` &&
      rule.destination === `/api/plasticloop?plasticloopRoute=${route}`), route)
    assert.equal(files.includes(route + '.js'), false)
  }
  const request = (route, method = 'GET') => call(plasticloop, { method, body: {}, query: { plasticloopRoute: route } })
  assert.equal((await request('waste-map', 'POST')).code, 405)
  assert.equal((await request('plasticloop-history', 'POST')).code, 405)
  assert.equal((await request('admin-waste-map')).code, 401)
  assert.equal((await request('admin-plasticloop-history')).code, 401)
  assert.equal((await request('waste-reports', 'POST')).code, 401)
  assert.equal((await request('waste-reports')).code, 401)
  assert.equal((await request('unknown')).code, 404)
})
