import { tableLabels } from '../src/shared/restaurant-tables.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { selectedTables, tableAvailability, tableSettings, tableRequest, peakTables, remainingTables, dhakaDate } from '../src/server/table-reservations.js'
import handler from '../api/table-reservations.js'
import { call } from './api-client.js'

const now = Date.parse('2026-12-02T08:00:00Z')
const entry = { date: '2026-12-03', start: '19:00', end: '20:00', quantity: 2 }
const config = { count: 4, opens: '10:00', closes: '22:00' }
const booking = (start, end, quantity, status = 'confirmed') => ({ start, end, quantity, status })

test('table reservation validation uses Dhaka time, real dates and bounded table quantities', () => {
  assert.deepEqual(tableRequest(entry, now), entry)
  assert.equal(dhakaDate(Date.parse('2026-12-02T19:00:00Z')), '2026-12-03')
  for (const change of [{ date: '2026-02-30' }, { start: '24:00' }, { end: '18:00' }, { end: '19:15' }, { quantity: 0 }, { quantity: 1.5 }, { quantity: '2' }, { date: '2026-12-01' }, { date: '2028-01-01' }]) {
    assert.throws(() => tableRequest({ ...entry, ...change }, now))
  }
  assert.throws(() => tableRequest({ ...entry, date: '2026-12-02', start: '13:00', end: '14:00' }, now), /future/)
})

test('overlap checks count peak concurrent tables, allow adjacent times and ignore cancellations', () => {
  const rows = [booking('18:00', '19:00', 4), booking('19:00', '19:30', 2), booking('19:30', '20:00', 3), booking('19:00', '20:00', 4, 'cancelled')]
  assert.equal(remainingTables(config, rows, entry), 1)
  assert.equal(peakTables(rows), 4)
  assert.equal(remainingTables(config, [...rows, booking('19:15', '19:45', 1)], entry), 0)
  assert.equal(remainingTables(config, rows, { ...entry, start: '20:00', end: '21:00' }), 4)
  assert.throws(() => remainingTables(null, [], entry), /not enabled/)
  assert.throws(() => remainingTables(config, [], { ...entry, end: '23:00' }), /hours/)
})

test('restaurant configuration rejects invalid counts and overnight hours', () => {
  assert.deepEqual(tableSettings(config), config)
  for (const change of [{ count: 0 }, { count: 1001 }, { count: '4' }, { closes: '09:00' }, { opens: 'invalid' }]) assert.throws(() => tableSettings({ ...config, ...change }))
})

test('private reservation and notification routes require authentication before database access', async () => {
  for (const view of ['vendor', 'mine', 'availability']) {
    assert.equal((await call(handler, { query: { view } })).code, 401)
  }
  for (const action of ['reserve', 'cancel', 'settings', 'read']) {
    assert.equal((await call(handler, { method: 'POST', body: { action } })).code, 401)
  }
})


test('table labels are stable and selections reject duplicates or invalid labels', () => {
  assert.deepEqual(tableLabels(6), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
  assert.equal(tableLabels(53)[52], 'AA1')
  assert.deepEqual(selectedTables(['B2', 'A1']), ['A1', 'B2'])
  for (const input of [undefined, [], ['A1', 'A1'], ['a1'], ['A3'], 'A1']) assert.throws(() => selectedTables(input), /distinct tables/)
})

test('specific tables are held for any overlap, released at boundaries, and legacy bookings retain capacity', () => {
  const rows = [{ ...booking('19:00', '19:30', 1), tables: ['A1'] }, { ...booking('19:30', '20:00', 1), tables: ['B2'] }]
  const available = tableAvailability(config, rows, entry)
  assert.deepEqual(available.filter(table => table.available).map(table => table.label), ['A2', 'B1'])
  assert.equal(tableAvailability(config, rows, { ...entry, start: '20:00', end: '21:00' }).filter(table => table.available).length, 4)
  assert.equal(tableAvailability(config, rows.map(row => ({ ...row, status: 'cancelled' })), entry).filter(table => table.available).length, 4)
  assert.equal(tableAvailability(config, [...rows, booking('19:00', '20:00', 1)], entry).filter(table => table.available).length, 1)
})
