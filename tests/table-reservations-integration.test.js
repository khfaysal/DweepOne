import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { MongoClient, ObjectId } from 'mongodb'
import { createUser } from '../src/server/auth.js'
import { closeDatabase } from '../src/server/database.js'
import auth from '../api/auth.js'
import handler from '../api/table-reservations.js'
import { call, post } from './api-client.js'

const uri = process.env.TEST_MONGO_URI
// Use a disposable replica-set database only; never use the application's database.
test('client tables are atomic, scoped, idempotent and notify the owning restaurant', { skip: !uri }, async t => {
  if (process.env.TEST_ALLOW_REMOTE !== '1') assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?$/)
  process.env.MONGODB_URI = uri
  process.env.MONGODB_DATABASE = 'dweep_test_' + randomUUID().replaceAll('-', '').slice(0, 24)
  const client = new MongoClient(uri)
  const db = client.db(process.env.MONGODB_DATABASE)
  t.after(async () => { try { await db.dropDatabase() } finally { await client.close(); await closeDatabase() } })
  const password = 'test passphrase for tables'
  async function account(name, role) {
    const email = name + '@example.org'
    await createUser({ name, email, password }, role)
    const result = await post(auth, { action: 'login', email, password })
    assert.equal(result.code, 200)
    return { cookie: result.headers['Set-Cookie'].split(';')[0], id: result.body.user.id }
  }
  const owner = await account('owner', 'vendor'), other = await account('other', 'vendor')
  const first = await account('first', 'customer'), second = await account('second', 'customer')
  const ownerId = new ObjectId(owner.id)
  await db.collection('businesses').insertMany(['Biryani', 'Seafood'].map(dishName => ({ ownerId, name: 'Island Kitchen', dishName, category: 'restaurant', status: 'approved' })))
  const vendorPost = (body, cookie = owner.cookie) => call(handler, { method: 'POST', body, cookie, query: { view: 'vendor' } })
  assert.equal((await vendorPost({ action: 'settings', count: 2, opens: '10:00', closes: '22:00' })).code, 200)
  const restaurants = await call(handler, { query: { view: 'restaurants' } })
  assert.equal(restaurants.body.restaurants.length, 1)
  assert.equal(restaurants.body.restaurants[0].booking.count, 2)
  const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  const input = { action: 'reserve', restaurantId: owner.id, date, start: '19:00', end: '20:00', quantity: 2, tables: ['A1', 'A2'], guest: 'Guest', contact: 'guest@example.org', requestId: randomUUID() }
  const results = await Promise.all([post(handler, input, first.cookie), post(handler, { ...input, requestId: randomUUID() }, second.cookie)])
  assert.deepEqual(results.map(result => result.code).sort(), [200, 200])
  assert.ok(results.every(result => result.body.booking.status === 'pending'))
  const decisions = await Promise.all(results.map(result => vendorPost({ action: 'confirm', bookingId: result.body.booking._id, reply: 'Your seats are ready.' })))
  assert.deepEqual(decisions.map(result => result.code).sort(), [200, 409])
  const winner = decisions[0].code === 200 ? first : second
  const confirmed = results[decisions[0].code === 200 ? 0 : 1].body.booking
  const retry = await post(handler, { ...input, requestId: confirmed.requestId }, winner.cookie)
  assert.equal(retry.body.booking._id, confirmed._id)
  assert.equal(await db.collection('tableReservations').countDocuments(), 2)
  assert.equal((await call(handler, { query: { view: 'vendor' }, cookie: owner.cookie })).body.unread, 1)
  assert.equal((await call(handler, { query: { view: 'vendor' }, cookie: other.cookie })).body.unread, 0)
  assert.equal((await vendorPost({ action: 'cancel', bookingId: confirmed._id }, other.cookie)).code, 409)
  assert.equal((await vendorPost({ action: 'settings', count: 1, opens: '10:00', closes: '22:00' })).code, 409)
  assert.equal((await vendorPost({ action: 'read', bookingId: confirmed._id })).code, 200)
  assert.equal((await call(handler, { query: { view: 'vendor' }, cookie: owner.cookie })).body.unread, 1)
  assert.equal((await post(handler, { action: 'cancel', bookingId: confirmed._id }, winner.cookie)).code, 200)
  assert.equal((await call(handler, { query: { view: 'vendor' }, cookie: owner.cookie })).body.unread, 2)
  assert.equal((await post(handler, { ...input, requestId: randomUUID() }, first.cookie)).code, 200)
})
