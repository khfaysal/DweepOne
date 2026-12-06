import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { serviceType, requestFields, transitionStatus } from '../src/server/service-requests.js'
import handler from '../src/server/routes/service-requests.js'
import deployed from '../api/table-reservations.js'
import { call } from './api-client.js'

const now = Date.parse('2026-12-06T08:00:00Z')
const input = { date: '2026-12-07', start: '14:00', end: '16:00', endDate: '2026-12-09', quantity: 2, guests: 3, guest: ' Visitor ', contact: 'visitor@example.org', message: ' Two rooms please ', pickup: 'Jetty' }

test('service requests support four services and derive their type from the business', () => {
  for (const [business, expected] of [[{ category: 'hotel' }, 'stay'], [{ category: 'restaurant' }, 'food'], [{ category: 'other', serviceType: 'ride' }, 'ride'], [{ category: 'other', serviceType: 'sea' }, 'sea'], [{ category: 'other', serviceType: 'searoute' }, null]]) assert.equal(serviceType(business), expected)
  const stay = requestFields({ ...input, kind: 'order', ownerId: 'forged', status: 'confirmed' }, 'stay', now)
  assert.equal(stay.kind, 'stay')
  assert.equal(stay.guest, 'Visitor')
  assert.equal(stay.message, 'Two rooms please')
  assert.equal(stay.end, null)
  assert.equal(stay.endDate, '2026-12-09')
  assert.equal(stay.status, undefined)
  assert.equal(stay.ownerId, undefined)
  for (const type of ['ride', 'sea']) assert.equal(requestFields(input, type, now).kind, type)
  for (const kind of ['order', 'seats']) assert.equal(requestFields({ ...input, kind }, 'food', now).kind, kind)
  assert.throws(() => requestFields({ ...input, kind: 'stay' }, 'food', now), /supported/)
  assert.throws(() => requestFields(input, null, now), /supported/)
})

test('requests reject past dates, invalid ranges, missing contact and invalid quantities', () => {
  for (const patch of [{ date: '2026-02-30' }, { date: '2026-12-06', start: '13:59' }, { date: '2028-01-01' }, { start: '25:00' }, { endDate: input.date }, { endDate: '2027-04-09' }, { quantity: 0 }, { quantity: 1.5 }, { quantity: '2' }, { guests: 0 }, { guests: 1001 }, { guest: '' }, { contact: '' }, { message: 'a'.repeat(1501) }]) assert.throws(() => requestFields({ ...input, ...patch }, 'stay', now), JSON.stringify(patch))
  for (const type of ['ride', 'sea', 'food']) {
    assert.throws(() => requestFields({ ...input, kind: 'seats', end: '13:00' }, type, now), /End time/)
    assert.throws(() => requestFields({ ...input, kind: 'seats', end: undefined }, type, now), /valid time/)
  }
  assert.throws(() => requestFields({ ...input, pickup: '' }, 'ride', now), /pickup/)
})

test('only an owner can confirm or decline and terminal requests cannot be reopened', () => {
  assert.equal(transitionStatus('pending', 'confirm', true, now + 1, now), 'confirmed')
  assert.equal(transitionStatus('pending', 'decline', true, now - 1, now), 'declined')
  for (const vendor of [true, false]) {
    assert.equal(transitionStatus('pending', 'cancel', vendor, now - 1, now), 'cancelled')
    assert.equal(transitionStatus('confirmed', 'cancel', vendor, now + 1, now), 'cancelled')
    assert.throws(() => transitionStatus('confirmed', 'cancel', vendor, now, now))
    for (const status of ['cancelled', 'declined']) for (const action of ['confirm', 'decline', 'cancel']) assert.throws(() => transitionStatus(status, action, vendor, now + 1, now))
  }
  assert.throws(() => transitionStatus('pending', 'confirm', false, now + 1, now))
  assert.throws(() => transitionStatus('pending', 'decline', false, now + 1, now))
  assert.throws(() => transitionStatus('pending', 'confirm', true, now, now))
})

test('service requests require authentication and enforce same-origin writes on both deployments', async () => {
  for (const view of ['mine', 'vendor']) {
    assert.equal((await call(handler, { query: { view } })).code, 401)
    assert.equal((await call(deployed, { query: { view, serviceRequests: '1' } })).code, 401)
    for (const action of ['request', 'confirm', 'decline', 'cancel', 'read']) assert.equal((await call(handler, { method: 'POST', body: { action }, query: { view } })).code, 401)
  }
  assert.equal((await call(handler, { method: 'POST', body: {}, headers: { origin: 'https://evil.example' } })).code, 403)
  assert.equal((await call(handler, { method: 'DELETE' })).code, 405)
  const config = JSON.parse(await readFile('vercel.json', 'utf8'))
  assert.ok(config.rewrites.some(rule => rule.source === '/api/service-requests' && rule.destination === '/api/table-reservations?serviceRequests=1'))
})
