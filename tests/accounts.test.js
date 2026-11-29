import { migrateLegacyAccount } from '../src/server/account-storage.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { randomUUID } from 'node:crypto'
import { MongoClient } from 'mongodb'
import auth from '../api/auth.js'
import businesses from '../api/businesses.js'
import admin from '../api/admin.js'
import vendorApi from '../api/vendor.js'
import { createUser, hashNewPassword, sessionPanel, checkPanelRole } from '../src/server/auth.js'
import { closeDatabase } from '../src/server/database.js'

import { call, post } from './api-client.js'

test('new passwords use inclusive role-specific length limits', async () => {
  for (const [role, min, max] of [['customer', 12, 128], ['vendor', 8, 32], ['super_admin', 8, 32]]) {
    for (const length of [min - 1, max + 1]) {
      await assert.rejects(hashNewPassword('x'.repeat(length), role), { status: 400 })
    }
    for (const length of [min, max]) {
      assert.match(await hashNewPassword('x'.repeat(length), role), /^[a-f0-9]{32}:[a-f0-9]{128}$/)
    }
  }
})

test('guest sessions, anonymous access, account roles and request boundaries', async () => {
  assert.equal((await call(auth)).body.user, null)
  assert.equal((await call(admin)).code, 401)
  assert.equal((await call(businesses)).code, 401)
  assert.equal((await post(auth, { action: 'register', role: 'super_admin', email: 'admin@example.org' })).code, 400)
  assert.equal((await call(auth, { method: 'POST', body: {}, headers: { origin: 'https://other.example' } })).code, 403)
  assert.equal((await call(auth, { method: 'POST', body: {}, headers: { 'content-type': 'text/plain' } })).code, 415)
  assert.equal((await call(auth, { method: 'DELETE' })).code, 405)
})

test('panel scope validation and sign-out cookies isolate each workspace', async () => {
  for (const [panel, role] of [['client', 'customer'], ['vendor', 'vendor'], ['super-admin', 'super_admin']]) {
    const headers = { 'x-dweep-panel': panel }
    assert.equal(sessionPanel({ headers }), panel)
    assert.doesNotThrow(() => checkPanelRole({ headers }, role))
    assert.throws(() => checkPanelRole({ headers }, role === 'vendor' ? 'super_admin' : 'vendor'), { status: 403 })
    assert.equal((await call(auth, { headers })).body.user, null)
    const logout = await call(auth, { method: 'POST', body: { action: 'logout' }, headers })
    assert.equal(logout.code, 204)
    assert.ok(logout.headers['Set-Cookie'].includes('dweep_session_' + panel + '='))
    assert.match(logout.headers['Set-Cookie'], /HttpOnly; SameSite=Lax; Path=\/; Max-Age=0/)
  }
  assert.equal((await call(auth, { headers: { 'x-dweep-panel': 'unknown' } })).code, 400)
  assert.equal((await call(auth, { method: 'POST', body: { action: 'register', role: 'vendor', email: 'vendor@example.org' },
    headers: { 'x-dweep-panel': 'super-admin' } })).code, 403)
})

const uri = process.env.TEST_MONGO_URI
test('accounts, roles, independent applications, session revocation and expiry against MongoDB', { skip: !uri }, async t => {
  // Integration tests own a fresh, uniquely named database on a loopback MongoDB server.
  if (process.env.TEST_ALLOW_REMOTE !== '1') assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?$/)
  process.env.MONGODB_URI = uri
  process.env.MONGODB_DATABASE = 'dweep_test_' + randomUUID().replaceAll('-', '').slice(0, 24)
  process.env.NODE_ENV = 'production'
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2500 })
  const db = client.db(process.env.MONGODB_DATABASE)
  t.after(async () => {
    try { await db.dropDatabase() } finally { await Promise.all([client.close(), closeDatabase()]) }
  })

  const password = 'test passphrase 123'
  const email = 'Owner@example.org'
  const registration = { action: 'register', role: 'vendor', name: 'First owner', email, password }
  const responses = await Promise.all([post(auth, registration), post(auth, registration)])
  assert.deepEqual(responses.map(r => r.code).sort(), [201, 409])
  assert.deepEqual(Object.keys(responses.find(r => r.code === 201).body.user).sort(), ['email', 'id', 'name', 'role'])
  const stored = await db.collection('vendors').findOne({ email: email.toLowerCase() })
  assert.match(stored.passwordHash, /^[a-f0-9]{32}:[a-f0-9]{128}$/)
  assert.equal(stored.password, undefined)
  const identity = await db.collection('users').findOne({ _id: stored._id })
  assert.equal(identity.passwordHash, undefined)
  assert.equal(identity.role, 'vendor')
  assert.equal((await post(auth, { action: 'login', email, password: 'wrong' })).code, 401)

  async function login(address) {
    const response = await post(auth, { action: 'login', email: address, password })
    assert.equal(response.code, 200)
    const header = response.headers['Set-Cookie']
    assert.match(header, /HttpOnly; SameSite=Lax; Path=\/; Max-Age=\d+; Secure/)
    return header.split(';')[0]
  }
  const vendor = await login(email)
  assert.equal((await call(auth, { cookie: vendor })).body.user.role, 'vendor')
  const token = vendor.split('=')[1]
  assert.equal(await db.collection('sessions').countDocuments({ _id: token }), 0)
  const business = { name: 'Island Inn', location: 'Jetty', category: 'hotel', stayCategory: 'hotel-resort', contact: 'inn@example.org',
    description: 'Guest rooms', ownerId: 'client-selected-owner', status: 'approved' }
  const first = await post(businesses, business, vendor)
  assert.equal(first.code, 201)
  assert.equal(first.body.business.ownerId, stored._id.toString())
  assert.equal(first.body.business.status, 'pending')
  const second = await post(businesses, { ...business, name: 'Jetty Kitchen', category: 'restaurant', foodCategory: 'restaurant' }, vendor)
  assert.notEqual(first.body.business._id, second.body.business._id)
  assert.equal((await call(businesses, { cookie: vendor })).body.businesses.length, 2)
  const query = { id: first.body.business._id }
  assert.equal((await call(businesses, { cookie: vendor, query })).code, 200)

  const otherEmail = 'other@example.org'
  await post(auth, { ...registration, email: otherEmail })
  const other = await login(otherEmail)
  assert.deepEqual((await call(businesses, { cookie: other, query: { ownerId: stored._id.toString() } })).body.businesses, [])
  assert.equal((await call(businesses, { cookie: other, query })).code, 404)
  assert.equal((await call(admin, { cookie: vendor })).code, 403)

  const shopperEmail = 'traveller@example.org'
  await post(auth, { ...registration, email: shopperEmail, role: 'customer' })
  const customer = await login(shopperEmail)
  assert.equal((await call(admin, { cookie: customer })).code, 403)
  assert.equal((await post(businesses, business, customer)).code, 403)
  const adminEmail = 'operator@example.org'
  await createUser({ name: 'Operator', email: adminEmail, password }, 'super_admin')
  const operator = await login(adminEmail)
  assert.equal((await call(admin, { cookie: operator })).body.user.role, 'super_admin')
  for (const cookie of [customer, operator]) {
    assert.equal((await call(vendorApi, { cookie })).code, 403)
    assert.equal((await post(vendorApi, { action: 'details' }, cookie)).code, 403)
  }
  assert.equal((await post(admin, { action: 'approve' }, vendor)).code, 403)

  await t.test('vendor and admin can stay signed in independently in the same browser', async () => {
    const scoped = (panel, body, cookie) => call(auth, { method: 'POST', body, cookie, headers: { 'x-dweep-panel': panel } })
    const vendorLogin = await scoped('vendor', { action: 'login', email, password }, vendor)
    assert.equal(vendorLogin.code, 200)
    const vendorCookie = vendorLogin.headers['Set-Cookie'].split(';')[0]
    assert.match(vendorCookie, /^__Host-dweep_session_vendor=/)
    assert.equal((await call(auth, { cookie: vendorCookie, headers: { 'x-dweep-panel': 'super-admin' } })).body.user, null)
    const wrongRole = await scoped('super-admin', { action: 'login', email, password }, vendorCookie)
    assert.equal(wrongRole.code, 403)
    assert.equal(wrongRole.headers['Set-Cookie'], undefined)
    const adminLogin = await scoped('super-admin', { action: 'login', email: adminEmail, password }, vendorCookie)
    assert.equal(adminLogin.code, 200)
    const adminCookie = adminLogin.headers['Set-Cookie'].split(';')[0]
    assert.match(adminCookie, /^__Host-dweep_session_super-admin=/)
    const combined = vendorCookie + '; ' + adminCookie
    const asPanel = (panel, handler = auth) => call(handler, { cookie: combined, headers: { 'x-dweep-panel': panel } })
    assert.equal((await asPanel('vendor')).body.user.role, 'vendor')
    assert.equal((await asPanel('super-admin')).body.user.role, 'super_admin')
    assert.equal((await asPanel('vendor', businesses)).code, 200)
    assert.equal((await asPanel('super-admin', admin)).code, 200)
    assert.equal((await asPanel('vendor', admin)).code, 403)
    // Renaming a cookie must not turn a vendor session into an admin session.
    const forged = vendorCookie.replace('_vendor=', '_super-admin=')
    assert.equal((await call(auth, { cookie: forged, headers: { 'x-dweep-panel': 'super-admin' } })).body.user, null)
    assert.equal((await scoped('super-admin', { action: 'logout' }, combined)).code, 204)
    assert.equal((await asPanel('super-admin')).body.user, null)
    assert.equal((await asPanel('vendor')).body.user.role, 'vendor')
    assert.equal((await scoped('vendor', { action: 'logout' }, combined)).code, 204)
    assert.equal((await asPanel('vendor')).body.user, null)
  })

  await t.test('explicit migration preserves legacy logins, sessions and profile details', async () => {
    const legacy = { ...stored, _id: undefined, email: 'legacy@example.org', vendorProfile: { name: 'Legacy Inn' } }
    delete legacy._id
    const { insertedId } = await db.collection('users').insertOne(legacy)
    const cookie = await login(legacy.email)
    assert.equal(await db.collection('vendors').findOne({ _id: insertedId }), null)
    assert.equal(await migrateLegacyAccount(insertedId), true)
    assert.equal(await migrateLegacyAccount(insertedId), false)
    assert.equal((await db.collection('users').findOne({ _id: insertedId })).passwordHash, undefined)
    const moved = await db.collection('vendors').findOne({ _id: insertedId })
    assert.equal(moved.passwordHash, stored.passwordHash)
    assert.deepEqual(moved.vendorProfile, legacy.vendorProfile)
    assert.equal((await call(auth, { cookie })).body.user.id, insertedId.toString())
    await login(legacy.email)
    assert.equal((await post(auth, { ...registration, email: legacy.email, role: 'customer' })).code, 409)
  })
  assert.equal((await post(auth, { action: 'logout' }, vendor)).code, 204)
  assert.equal((await call(businesses, { cookie: vendor })).code, 401)
  await db.collection('sessions').updateMany({}, { $set: { expiresAt: new Date(0) } })
  assert.equal((await call(admin, { cookie: operator })).code, 401)
  for (let i = 0; i < 12; i++) {
    assert.equal((await post(auth, { action: 'login', email: 'limits@example.org', password: '' })).code, 401)
  }
  assert.equal((await post(auth, { action: 'login', email: 'limits@example.org', password: '' })).code, 429)
})
