import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { Writable } from 'node:stream'
import { v2 as cloudinary } from 'cloudinary'
import { MongoClient } from 'mongodb'
import { call, post } from './api-client.js'
import { closeDatabase } from '../src/server/database.js'
import { createUser } from '../src/server/auth.js'
import auth from '../api/auth.js'
import admin from '../api/admin.js'
import applications from '../api/businesses.js'
import vendor from '../api/vendor.js'
import { reservationFields } from '../src/server/platform.js'

test('hotel totals use the confirmed nightly rates and exclude checkout day', () => {
  const item = { name: 'Sea view', kind: 'room', available: true, price: 200, capacity: 2, dates: [{ date: '2027-01-02', price: 300 }] }
  const entry = reservationFields({ date: '2027-01-01', end: '2027-01-03', quantity: 2, guest: 'Guest', contact: 'Phone' }, item)
  assert.equal(entry.total, 1000)
  assert.deepEqual(entry.days, ['2027-01-01', '2027-01-02'])
})

const uri = process.env.TEST_MONGO_URI
test('two dashboards share review, operations, permissions and reservation history', { skip: !uri }, async t => {
  assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?$/)
  process.env.MONGODB_URI = uri
  process.env.MONGODB_DATABASE = 'dweep_test_' + randomUUID().replaceAll('-', '')
  const client = new MongoClient(uri)
  const db = client.db(process.env.MONGODB_DATABASE)
  t.after(async () => { try { await db.dropDatabase() } finally { await client.close(); await closeDatabase() } })
  const password = 'test passphrase for dashboard'
  async function login(email) {
    const res = await post(auth, { action: 'login', email, password })
    assert.equal(res.code, 200)
    return res.headers['Set-Cookie'].split(';')[0]
  }
  async function account(name, role) {
    const email = name + '@example.org'
    await createUser({ name, email, password }, role)
    return login(email)
  }
  const owner = await account('owner', 'super_admin'), host = await account('host', 'vendor'), other = await account('other', 'vendor')
  const form = { name: 'Island Inn', description: 'Rooms', category: 'hotel', location: 'Jetty', contact: 'Hotel phone' }
  const hotel = (await post(applications, form, host)).body.business._id
  const cafe = (await post(applications, { ...form, category: 'restaurant', name: 'Coral Café' }, host)).body.business._id
  const details = (businessId, cookie = host) => call(vendor, { cookie, query: { businessId } })
  const edit = (action, body, businessId = hotel, cookie = host) => post(vendor, { businessId, action, ...body }, cookie)
  const review = async (businessId, action, cookie = owner) => {
    const row = (await details(businessId)).body.business
    return post(admin, { id: businessId, revision: row.revision || 0, action, note: 'Updated information' }, cookie)
  }
  const [arrival, secondNight, departure] = [2, 3, 4].map(day =>
    new Date(Date.UTC(new Date().getUTCFullYear() + 1, 0, day)).toISOString().slice(0, 10))
  const itemForm = { kind: 'room', name: 'Suite', capacity: 1, price: 1250, available: true }
  let room
  await t.test('correction, resubmission, competing decisions and scoped reads', async () => {
    assert.equal((await edit('item', itemForm)).code, 409)
    assert.equal((await review(hotel, 'correct')).code, 200)
    assert.equal((await post(applications, { ...form, id: hotel, action: 'resubmit' }, other)).code, 409)
    assert.equal((await post(applications, { ...form, id: hotel, action: 'resubmit' }, host)).code, 200)
    const decisions = await Promise.all([review(hotel, 'approve'), review(hotel, 'approve')])
    assert.deepEqual(decisions.map(res => res.code).sort(), [200,409])
    assert.equal((await details(cafe)).body.business.status, 'pending')
    assert.equal((await details(hotel, other)).code, 404)
    assert.equal((await edit('item', itemForm, hotel, other)).code, 409)
    assert.equal((await edit('item', itemForm)).code, 200)
    room = (await details(hotel)).body.items[0]._id
    assert.equal((await edit('date', { itemId: room, date: secondNight, price: 1700, capacity: 1, available: true })).code, 200)
    assert.equal((await edit('photo', { data: 'invalid' })).code, 400)
  })
  await t.test('last room, replayed request, cancellation and suspension', async () => {
    const visit = { itemId: room, date:arrival, end:departure, quantity:1, guest:'Guest', contact:'Phone' }
    const ids = [randomUUID(),randomUUID()]
    const results = await Promise.all(ids.map(requestId => edit('reserve', { ...visit, requestId })))
    assert.deepEqual(results.map(res => res.code).sort(), [200,409])
    const winner = results.findIndex(res => res.code === 200)
    assert.equal((await edit('reserve', { ...visit, requestId: ids[winner] })).body.bookingId, results[winner].body.bookingId)
    assert.equal((await details(hotel)).body.reservations.records[0].total, 2950)
    const availability = await call(vendor, { cookie: host, query: { view:'availability', businessId:hotel, itemId:room, date:secondNight } })
    assert.deepEqual(availability.body, { price:1700, slots:[{ slot:'', reserved:1, remaining:0 }] })
    assert.equal((await edit('date', { itemId:room, date:secondNight, price:1700, capacity:0, available:true })).code,409)
    assert.equal((await edit('cancel', { bookingId: results[winner].body.bookingId })).code, 200)
    assert.equal((await edit('reserve', { ...visit, requestId: randomUUID() })).code, 200)
    assert.equal((await review(hotel, 'suspend')).code, 200)
    assert.equal((await edit('item', itemForm)).code, 409)
    assert.equal((await review(hotel, 'reactivate')).code, 200)
  })
  await t.test('seating capacity is independent for each time slot', async () => {
    assert.equal((await review(cafe,'approve')).code, 200)
    assert.equal((await edit('item', { ...itemForm, kind:'seating', capacity:4, slots:['12:00','18:00'] }, cafe)).code, 200)
    const table = (await details(cafe)).body.items[0]._id
    const reserve = (slot, quantity) => edit('reserve', { itemId:table, date:'2027-02-01', quantity, slot, guest:'Group', contact:'Phone', requestId:randomUUID() }, cafe)
    assert.equal((await reserve('12:00',3)).code,200)
    assert.equal((await reserve('12:00',2)).code,409)
    assert.equal((await reserve('18:00',4)).code,200)
    assert.equal((await reserve('21:00',1)).code,400)
  })
  await t.test('business and catalog photos are attached to their owner after upload', async t => {
    Object.assign(process.env, { CLOUDINARY_CLOUD_NAME: 'test', CLOUDINARY_API_KEY: 'test', CLOUDINARY_API_SECRET: 'test' })
    t.mock.method(cloudinary.uploader, 'upload_stream', (options, done) => new Writable({
      write(chunk, encoding, next) { next() },
      final(next) {
        done(null, { public_id: options.public_id, secure_url:'https://res.cloudinary.com/test/' + options.public_id, width:1, height:1 })
        next()
      },
    }))
    const data = Buffer.from('89504e470d0a1a0a','hex').toString('base64')
    assert.equal((await edit('photo', { data }, hotel, other)).code,404)
    assert.equal((await edit('photo', { data })).code,200)
    assert.equal((await edit('photo', { data, itemId:room })).code,200)
    const result = (await details(hotel)).body
    assert.ok(result.business.photo.cloudinaryPublicId.startsWith('dweep/businesses/' + hotel + '/'))
    assert.equal(result.items[0].photo.url, result.business.photo.url)
  })
  await t.test('administrative permissions, search and durable audit', async () => {
    assert.equal((await post(admin, { action:'teammate', access:'support', name:'Support', email:'support@example.org', password }, owner)).code,200)
    const support = await login('support@example.org')
    assert.equal((await review(hotel,'suspend',support)).code,403)
    assert.equal((await call(admin, { cookie:support, query:{ view:'team' } })).code,403)
    assert.equal((await call(admin,{ cookie:support,query:{ view:'reservations' } })).body.records.length,4)
    const directory = (await call(admin,{cookie:owner,query:{view:'accounts',q:'host@'}})).body.records
    assert.equal(directory.length,1); assert.equal(directory[0].passwordHash,undefined)
    assert.equal((await post(admin,{action:'disable',id:directory[0]._id},owner)).code,200)
    assert.equal((await call(applications,{cookie:host})).code,401)
    assert.equal((await post(admin,{action:'enable',id:directory[0]._id},owner)).code,200)
    assert.equal((await call(applications,{cookie:host})).code,401)
    const log = (await call(admin,{cookie:owner,query:{view:'activity'}})).body.records
    assert.ok(log.some(row => row.action === 'approve' && row.subject === 'Island Inn' && row.actor === 'owner'))
  })
})
