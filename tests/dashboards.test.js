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
  if (process.env.TEST_ALLOW_REMOTE !== '1') assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?$/)
  process.env.MONGODB_URI = uri
  process.env.MONGODB_DATABASE = 'dweep_test_' + randomUUID().replaceAll('-', '').slice(0, 24)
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
  const form = { name: 'Island Inn', description: 'Rooms', category: 'hotel', stayCategory: 'hotel-resort', location: 'Jetty', contact: 'Hotel phone' }
  const hotel = (await post(applications, form, host)).body.business._id
  const cafe = (await post(applications, { ...form, category: 'restaurant', foodCategory: 'restaurant', name: 'Coral Café' }, host)).body.business._id
  const details = (businessId, cookie = host) => call(vendor, { cookie, query: { businessId } })
  const edit = (action, body, businessId = hotel, cookie = host) => post(vendor, { businessId, action, ...body }, cookie)
  const review = async (businessId, action, cookie = owner) => {
    const row = (await details(businessId)).body.business
    return post(admin, { id: businessId, revision: row.revision || 0, action, note: 'Updated information', changeArea: 'Business bio', suggestion: 'Describe the services offered clearly.' }, cookie)
  }
  const [arrival, secondNight, departure] = [2, 3, 4].map(day =>
    new Date(Date.UTC(new Date().getUTCFullYear() + 1, 0, day)).toISOString().slice(0, 10))
  const itemForm = { kind: 'room', name: 'Suite', capacity: 1, price: 1250, available: true }
  let room
  await t.test('provider directory groups services by owner without exposing credentials', async () => {
    const response = await call(admin, { cookie: owner, query: { view: 'providers', q: 'host' } })
    assert.equal(response.code, 200)
    assert.equal(response.body.records.length, 1)
    const provider = response.body.records[0]
    assert.equal(provider.name, 'host')
    assert.equal(provider.passwordHash, undefined)
    assert.equal(provider.services.length, 2)
    assert.ok(provider.services.every(service => service.ownerId === provider._id))
    assert.equal((await call(admin, { cookie: host, query: { view: 'providers' } })).code, 403)
  })
  await t.test('public stays exclude unapproved properties', async () => {
    const result = await call(applications, { query: { view: 'stays' } })
    assert.equal(result.code, 200)
    assert.deepEqual(result.body.businesses, [])
    const food = await call(applications, { query: { view: 'food' } })
    assert.equal(food.code, 200)
    assert.deepEqual(food.body.businesses, [])
  })
  await t.test('minimal applications stay pending and cannot add menu items', async () => {
    const response = await post(applications, { name: 'Small Cafe', category: 'restaurant', foodCategory: 'restaurant', description: 'Fresh island breakfasts.' }, host)
    assert.equal(response.code, 201)
    assert.equal(response.body.business.status, 'pending')
    const businessId = response.body.business._id
    assert.equal((await edit('item', { kind: 'menu', name: 'Eggs', price: 100, available: true, mealPeriods: ['breakfast'] }, businessId)).code, 409)
    assert.equal((await edit('photo', { data: 'invalid' }, businessId)).code, 400)
  })
  await t.test('correction, resubmission, competing decisions and scoped reads', async () => {
    assert.equal((await edit('item', itemForm)).code, 409)
    assert.equal((await review(hotel, 'correct')).code, 200)
    assert.equal((await post(applications, { ...form, id: hotel, action: 'resubmit', revision: (await details(hotel)).body.business.revision }, other)).code, 409)
    assert.equal((await post(applications, { ...form, id: hotel, action: 'resubmit', revision: (await details(hotel)).body.business.revision }, host)).code, 200)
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
  await t.test('public stays include approved properties without private owner fields', async () => {
    const result = await call(applications, { query: { view: 'stays' } })
    assert.equal(result.code, 200)
    assert.equal(result.body.businesses.length, 1)
    const property = result.body.businesses[0]
    assert.equal(property._id, hotel)
    assert.equal(property.stayCategory, 'hotel-resort')
    for (const key of Object.keys(property)) assert.ok(['_id', 'name', 'description', 'contact', 'location', 'stayCategory', 'photo', 'photos'].includes(key))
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
    const directory = await call(admin, { cookie: owner, query: { view: 'reservations', category: 'restaurant', status: 'confirmed', q: 'Group' } })
    assert.equal(directory.code, 200)
    assert.equal(directory.body.records.length, 2)
    assert.ok(directory.body.records.every(row => row.businessName === 'Coral Café' && row.guest === 'Group' && row.kind === 'seating'))
  })
  await t.test('public food listings expose only approved vendors and available menu details', async () => {
    const visible = await edit('item', { kind: 'menu', name: 'Fish plate', price: 350, available: true }, cafe)
    const hidden = await edit('item', { kind: 'menu', name: 'Unavailable dish', price: 250, available: false }, cafe)
    assert.equal(visible.code, 200)
    assert.equal(hidden.code, 200)
    const result = await call(applications, { query: { view: 'food' } })
    assert.equal(result.code, 200)
    assert.equal(result.body.businesses.length, 1)
    const listing = result.body.businesses[0]
    assert.equal(listing._id, cafe)
    assert.equal(listing.foodCategory, 'restaurant')
    for (const key of Object.keys(listing)) assert.ok(['_id', 'name', 'description', 'contact', 'location', 'foodCategory', 'foodCategoryLabel', 'dishName', 'category', 'photo', 'photos', 'menu'].includes(key))
    assert.deepEqual(listing.menu, [{ _id: visible.body.itemId, name: 'Fish plate', price: 350 }])
    await edit('deleteItem', { itemId: visible.body.itemId }, cafe)
    await edit('deleteItem', { itemId: hidden.body.itemId }, cafe)
    assert.equal((await review(cafe, 'suspend')).code, 200)
    assert.deepEqual((await call(applications, { query: { view: 'food' } })).body.businesses, [])
    assert.equal((await review(cafe, 'reactivate')).code, 200)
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
    // Re-uploading the same file is idempotent; a different photo extends the gallery.
    assert.equal((await edit('photo', { data })).code, 200)
    const secondPhoto = Buffer.from('89504e470d0a1a0a00', 'hex').toString('base64')
    assert.equal((await edit('photo', { data: secondPhoto })).code, 200)
    const result = (await details(hotel)).body
    assert.equal(result.business.photos.length, 2)
    assert.deepEqual(result.business.photos[0], result.business.photo)
    assert.equal(result.items[0].photos.length, 1)
    assert.ok(result.business.photo.cloudinaryPublicId.startsWith('dweep/vendors/services/' + result.business.ownerId + '/' + hotel + '/'))
    assert.equal(result.items[0].photo.url, result.business.photo.url)
  })
  await t.test('owners edit and delete services; admin instructions survive resubmission', async () => {
    const created = await post(applications, { name: 'Test service', category: 'other', description: 'Guided walks' }, host)
    const businessId = created.body.business._id
    const current = async () => (await details(businessId)).body.business
    const change = async (action, fields = {}, cookie = host) => {
      const row = await current()
      return post(applications, { ...row, ...fields, id: businessId, revision: row.revision || 0, action }, cookie)
    }
    assert.equal((await change('edit', { name: 'Coastal walks' }, other)).code, 409)
    assert.equal((await change('edit', { name: 'Coastal walks' })).code, 200)
    assert.equal((await current()).status, 'pending')
    assert.equal((await review(businessId, 'correct')).code, 200)
    assert.equal((await current()).suggestion, 'Describe the services offered clearly.')
    assert.equal((await change('resubmit', { description: 'Small guided beach walks.' })).code, 200)
    assert.equal((await current()).reviewHistory.length, 1)
    assert.equal((await review(businessId, 'approve')).code, 200)
    const fields = { kind: 'service', name: 'Morning walk', price: 200, capacity: 5, available: true }
    assert.equal((await edit('item', fields, businessId)).code, 200)
    const itemId = (await details(businessId)).body.items[0]._id
    const snapshot = await current()
    assert.equal((await change('edit', { description: 'Updated bio' })).code, 200)
    assert.equal((await current()).status, 'approved')
    assert.equal((await post(applications, { ...snapshot, id: businessId, revision: snapshot.revision, action: 'delete' }, host)).code, 409)
    assert.equal((await change('edit', { category: 'hotel', stayCategory: 'hotel-resort' })).code, 409)
    assert.equal((await edit('deleteItem', { itemId }, businessId, other)).code, 409)
    assert.equal((await review(businessId, 'correct')).code, 200)
    assert.equal((await edit('item', { ...fields, itemId, price: 250 }, businessId)).code, 200)
    assert.equal((await edit('item', fields, businessId)).code, 409)
    assert.equal((await change('resubmit')).code, 200)
    assert.equal((await review(businessId, 'approve')).code, 200)
    assert.equal((await call(admin, { cookie: owner, query: { view: 'business-inventory', id: businessId } })).body.items.length, 1)
    const booking = await edit('reserve', { itemId, date: arrival, quantity: 1, guest: 'Walker', contact: 'Phone', requestId: randomUUID() }, businessId)
    assert.equal(booking.code, 200)
    assert.equal((await edit('deleteItem', { itemId }, businessId)).code, 409)
    assert.equal((await change('delete')).code, 409)
    assert.equal((await edit('cancel', { bookingId: booking.body.bookingId }, businessId)).code, 200)
    assert.equal((await edit('deleteItem', { itemId }, businessId)).code, 200)
    assert.equal((await details(businessId)).body.items.length, 0)
    assert.equal((await edit('item', { ...fields, itemId }, businessId)).code, 404)
    assert.equal((await change('delete', {}, other)).code, 409)
    assert.equal((await change('delete')).code, 200)
    assert.equal((await details(businessId)).code, 404)
    assert.equal((await call(applications, { cookie: host })).body.businesses.some(row => row._id === businessId), false)
    assert.ok(await db.collection('bookings').findOne({ guest: 'Walker' }))
  })
  await t.test('vendor profiles are private, reused and attached to admin reviews', async () => {
    const profile = { name: 'Island Services', ownerName: 'Host', category: 'other', description: 'Island tours', contact: '01700000000', email: 'host@example.org', location: 'Jetty', hours: '9am–5pm' }
    assert.equal((await call(vendor, { query: { view: 'profile' } })).code, 401)
    assert.equal((await post(vendor, { ...profile, action: 'profile' }, owner)).code, 403)
    assert.equal((await post(vendor, { ...profile, action: 'profile' }, host)).code, 200)
    assert.equal((await call(vendor, { cookie: host, query: { view: 'profile' } })).body.profile.hours, profile.hours)
    assert.equal((await call(vendor, { cookie: other, query: { view: 'profile' } })).body.profile, null)
    const response = await post(applications, { action: 'create', name: 'Sunset tours', vendorProfile: { name: 'Forged' } }, host)
    assert.equal(response.code, 201)
    const business = response.body.business
    assert.equal(business.contact, profile.contact)
    assert.equal(business.vendorProfile.name, profile.name)
    assert.equal((await post(vendor, { ...profile, name: 'Changed name', action: 'profile' }, host)).code, 200)
    const reviews = await call(admin, { cookie: owner, query: { view: 'businesses', q: 'Sunset tours' } })
    assert.equal(reviews.body.records[0].vendorProfile.name, profile.name)
    assert.equal((await review(business._id, 'correct')).code, 200)
    const current = (await details(business._id)).body.business
    const resubmitted = await post(applications, { ...current, action: 'resubmit', id: business._id, revision: current.revision }, host)
    assert.equal(resubmitted.code, 200)
    assert.equal(resubmitted.body.business.vendorProfile.name, 'Changed name')
  })
  await t.test('profile pictures are scoped to the signed-in vendor and survive detail edits', async t => {
    Object.assign(process.env, { CLOUDINARY_CLOUD_NAME: 'test', CLOUDINARY_API_KEY: 'test', CLOUDINARY_API_SECRET: 'test' })
    t.mock.method(cloudinary.uploader, 'upload_stream', (options, done) => new Writable({
      write(chunk, encoding, next) { next() },
      final(next) { done(null, { public_id: options.public_id, secure_url: 'https://res.cloudinary.com/test/' + options.public_id, width: 32, height: 32 }); next() },
    }))
    const data = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64')
    assert.equal((await post(vendor, { action: 'profilePhoto', data })).code, 401)
    assert.equal((await post(vendor, { action: 'profilePhoto', data }, owner)).code, 403)
    assert.equal((await post(vendor, { action: 'profilePhoto', data: 'invalid' }, host)).code, 400)
    const uploaded = await post(vendor, { action: 'profilePhoto', data }, host)
    assert.equal(uploaded.code, 200)
    const photo = uploaded.body.profile.photo
    assert.ok(photo.cloudinaryPublicId.startsWith('dweep/vendors/profiles/'))
    const saved = await post(vendor, { ...uploaded.body.profile, action: 'profile', name: 'Updated profile', photo: { url: 'https://example.org/forged.png' } }, host)
    assert.equal(saved.code, 200)
    assert.deepEqual(saved.body.profile.photo, photo)
    assert.equal(saved.body.profile.name, 'Updated profile')
    assert.equal((await call(vendor, { cookie: other, query: { view: 'profile' } })).body.profile, null)
    const draft = await post(vendor, { action: 'profilePhoto', data }, other)
    assert.equal(draft.code, 200)
    assert.notEqual(draft.body.profile.photo.cloudinaryPublicId, photo.cloudinaryPublicId)
  })
  await t.test('public rides expose approved ride providers and their pickup pins only', async () => {
    const created = await post(applications, { name: 'Island Cycles', category: 'other', serviceType: 'ride', rideCategory: 'cycle', description: 'Cycle rentals', mapLatitude: '20.6275', mapLongitude: '92.3226' }, host)
    assert.equal(created.code, 201)
    const businessId = created.body.business._id
    const publicRides = () => call(applications, { query: { view: 'rides' } })
    assert.deepEqual((await publicRides()).body.businesses, [])
    assert.equal((await review(businessId, 'approve')).code, 200)
    const service = await edit('item', { kind: 'service', name: 'Daily cycle hire', price: 300, capacity: 2, available: true }, businessId)
    assert.equal(service.code, 200)
    const result = await publicRides()
    assert.equal(result.code, 200)
    assert.equal(result.body.businesses.length, 1)
    const listing = result.body.businesses[0]
    assert.equal(listing._id, businessId)
    assert.equal(listing.rideCategory, 'cycle')
    assert.deepEqual(listing.mapLocation, { latitude: 20.6275, longitude: 92.3226 })
    assert.deepEqual(listing.services, [{ _id: service.body.itemId, name: 'Daily cycle hire', price: 300 }])
    for (const key of Object.keys(listing)) assert.ok(['_id', 'name', 'description', 'contact', 'location', 'mapLocation', 'rideCategory', 'photo', 'photos', 'services'].includes(key))
    assert.equal((await review(businessId, 'suspend')).code, 200)
    assert.deepEqual((await publicRides()).body.businesses, [])
  })
  await t.test('public sea experiences expose approved operators and meeting pins only', async () => {
    const created = await post(applications, { name: 'Island Divers', category: 'other', serviceType: 'sea', seaCategory: 'snorkeling', description: 'Guided snorkeling', mapLatitude: '20.6275', mapLongitude: '92.3226' }, host)
    assert.equal(created.code, 201)
    const businessId = created.body.business._id
    const publicSea = () => call(applications, { query: { view: 'sea' } })
    assert.deepEqual((await publicSea()).body.businesses, [])
    assert.equal((await review(businessId, 'approve')).code, 200)
    const service = await edit('item', { kind: 'service', name: 'Guided snorkeling session', price: 300, capacity: 2, available: true }, businessId)
    assert.equal(service.code, 200)
    const result = await publicSea()
    assert.equal(result.code, 200)
    assert.equal(result.body.businesses.length, 1)
    const listing = result.body.businesses[0]
    assert.equal(listing._id, businessId)
    assert.equal(listing.seaCategory, 'snorkeling')
    assert.deepEqual(listing.mapLocation, { latitude: 20.6275, longitude: 92.3226 })
    assert.deepEqual(listing.services, [{ _id: service.body.itemId, name: 'Guided snorkeling session', price: 300 }])
    for (const key of Object.keys(listing)) assert.ok(['_id', 'name', 'description', 'contact', 'location', 'mapLocation', 'seaCategory', 'photo', 'photos', 'services'].includes(key))
    assert.equal((await review(businessId, 'suspend')).code, 200)
    assert.deepEqual((await publicSea()).body.businesses, [])
  })
  await t.test('public SeaRoute exposes approved travel providers and excludes unrelated services', async () => {
    const created = await post(applications, { name: 'Island Travel', category: 'other', serviceType: 'searoute', seaRouteCategory: 'passenger-ship', description: 'Passenger travel', mapLatitude: '20.6275', mapLongitude: '92.3226' }, host)
    assert.equal(created.code, 201)
    const businessId = created.body.business._id
    const publicSeaRoute = () => call(applications, { query: { view: 'searoute' } })
    assert.deepEqual((await publicSeaRoute()).body.businesses, [])
    assert.equal((await review(businessId, 'approve')).code, 200)
    const service = await edit('item', { kind: 'service', name: 'Passenger crossing', price: 300, capacity: 2, available: true }, businessId)
    assert.equal(service.code, 200)
    const result = await publicSeaRoute()
    assert.equal(result.code, 200)
    assert.equal(result.body.businesses.length, 1)
    const listing = result.body.businesses[0]
    assert.equal(listing._id, businessId)
    assert.equal(listing.seaRouteCategory, 'passenger-ship')
    assert.deepEqual(listing.mapLocation, { latitude: 20.6275, longitude: 92.3226 })
    assert.deepEqual(listing.services, [{ _id: service.body.itemId, name: 'Passenger crossing', price: 300 }])
    for (const key of Object.keys(listing)) assert.ok(['_id', 'name', 'description', 'location', 'mapLocation', 'seaRouteCategory', 'photo', 'photos', 'services'].includes(key))
    assert.equal((await review(businessId, 'suspend')).code, 200)
    assert.deepEqual((await publicSeaRoute()).body.businesses, [])
  })
  await t.test('administrative permissions, search and durable audit', async () => {
    assert.equal((await post(admin, { action:'teammate', access:'support', name:'Support', email:'support@example.org', password }, owner)).code,200)
    const support = await login('support@example.org')
    assert.equal((await review(hotel,'suspend',support)).code,403)
    assert.equal((await call(admin, { cookie:support, query:{ view:'team' } })).code,403)
    assert.equal((await call(admin,{ cookie:support,query:{ view:'reservations' } })).body.records.length,5)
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
