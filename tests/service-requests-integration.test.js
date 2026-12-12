import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { MongoClient, ObjectId } from 'mongodb'
import { createUser } from '../src/server/auth.js'
import { closeDatabase } from '../src/server/database.js'
import { stayCategories } from '../src/shared/stay-categories.js'
import auth from '../api/auth.js'
import businesses from '../api/businesses.js'
import handler from '../src/server/routes/service-requests.js'
import { call, post } from './api-client.js'

const uri = process.env.TEST_MONGO_URI
test('service requests route to the real owner, isolate guests, replay safely and enforce owner decisions', { skip: !uri }, async t => {
  if (process.env.TEST_ALLOW_REMOTE !== '1') assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?$/)
  process.env.MONGODB_URI = uri
  process.env.MONGODB_DATABASE = 'dweep_test_' + randomUUID().replaceAll('-', '').slice(0, 24)
  const client = new MongoClient(uri)
  const db = client.db(process.env.MONGODB_DATABASE)
  t.after(async () => { try { await db.dropDatabase() } finally { await client.close(); await closeDatabase() } })
  async function account(name, role) {
    const email = name + '@example.org', password = 'service test passphrase'
    await createUser({ name, email, password }, role)
    const result = await post(auth, { action: 'login', email, password })
    assert.equal(result.code, 200)
    return { cookie: result.headers['Set-Cookie'].split(';')[0], id: result.body.user.id }
  }
  const owner = await account('owner', 'vendor'), other = await account('other', 'vendor')
  const guest = await account('guest', 'customer'), outsider = await account('outsider', 'customer')
  const records = [
    { category: 'hotel', stayCategory: stayCategories[0].id }, { category: 'restaurant' },
    { category: 'other', serviceType: 'ride' }, { category: 'other', serviceType: 'sea' },
  ].map((row, index) => ({ ...row, _id: new ObjectId(), ownerId: new ObjectId(owner.id), name: 'Service ' + index, contact: 'Public phone', status: 'approved' }))
  await db.collection('businesses').insertMany(records)
  const catalog = await call(businesses, { query: { view: 'stays' } })
  assert.equal(catalog.body.businesses[0].contact, 'Public phone')
  assert.equal(catalog.body.businesses[0].ownerId, undefined)
  const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10)
  const endDate = new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10)
  const base = { action: 'request', date, endDate, start: '14:00', end: '16:00', kind: 'order', quantity: 2, guests: 3, guest: 'Guest', contact: 'guest@example.org', message: 'Please confirm price and availability', pickup: 'Jetty' }
  const list = (cookie, view) => call(handler, { cookie, query: { view } })
  const decide = (booking, action, cookie = owner.cookie, extras = {}) => call(handler, { method: 'POST', query: { view: 'vendor' }, cookie, body: { action, bookingId: booking._id, revision: booking.revision, availabilityChecked: true, reply: 'Confirmed at the agreed price.', ...extras } })
  const created = []
  for (const business of records) {
    const input = { ...base, businessId: business._id.toString(), requestId: randomUUID(), ownerId: other.id, status: 'confirmed' }
    const replies = await Promise.all([post(handler, input, guest.cookie), post(handler, input, guest.cookie)])
    assert.deepEqual(replies.map(row => row.code), [200, 200])
    assert.equal(replies[0].body.booking._id, replies[1].body.booking._id)
    assert.equal(replies[0].body.booking.ownerId, owner.id)
    assert.equal(replies[0].body.booking.status, 'pending')
    assert.equal((await post(handler, { ...input, quantity: 4 }, guest.cookie)).code, 409)
    created.push(replies[0].body.booking)
  }
  assert.equal(await db.collection('serviceRequests').countDocuments(), 4)
  assert.equal((await list(owner.cookie, 'vendor')).body.unread, 4)
  assert.equal((await list(other.cookie, 'vendor')).body.records.length, 0)
  assert.equal((await list(outsider.cookie, 'mine')).body.records.length, 0)
  assert.equal((await list(guest.cookie, 'vendor')).code, 403)
  assert.equal((await decide(created[0], 'confirm', other.cookie)).code, 409)
  assert.equal((await decide(created[0], 'confirm', guest.cookie)).code, 403)
  assert.equal((await decide(created[0], 'confirm', owner.cookie, { availabilityChecked: false })).code, 400)
  assert.equal((await post(handler, { action: 'confirm', bookingId: created[0]._id, revision: 0 }, guest.cookie)).code, 409)
  const decisions = await Promise.all([decide(created[0], 'confirm'), decide(created[0], 'decline')])
  assert.deepEqual(decisions.map(row => row.code).sort(), [200, 409])
  let stay = (await list(guest.cookie, 'mine')).body.records.find(row => row._id === created[0]._id)
  assert.equal(stay.revision, 1)
  assert.equal(stay.customerReadAt, null)
  assert.equal(stay.reply, 'Confirmed at the agreed price.')
  assert.equal((await decide(created[0], 'confirm')).code, 409)
  if (stay.status === 'confirmed') {
    assert.equal((await post(businesses, { action: 'delete', id: records[0]._id.toString(), revision: 0 }, owner.cookie)).code, 409)
    assert.equal((await post(handler, { action: 'cancel', bookingId: stay._id, revision: 1 }, outsider.cookie)).code, 409)
    assert.equal((await post(handler, { action: 'cancel', bookingId: stay._id, revision: 1 }, guest.cookie)).code, 200)
  }
  await db.collection('businesses').updateOne({ _id: records[2]._id }, { $set: { status: 'suspended' } })
  assert.equal((await decide(created[2], 'confirm')).code, 409)
  assert.equal((await decide(created[2], 'decline')).code, 200)
  assert.equal((await decide(created[3], 'confirm')).code, 200)
  assert.equal((await decide(created[3], 'read')).code, 200) // Stale read cannot clear a later notification.
  const current = (await list(guest.cookie, 'mine')).body.records.find(row => row._id === created[3]._id)
  assert.equal(current.status, 'confirmed')
  assert.equal((await post(handler, { action: 'read', bookingId: current._id, revision: current.revision }, guest.cookie)).code, 200)
  assert.ok((await list(guest.cookie, 'mine')).body.records.find(row => row._id === current._id).customerReadAt)
})
