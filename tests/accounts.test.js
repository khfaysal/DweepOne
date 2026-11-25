import assert from 'node:assert/strict'
import test from 'node:test'
import { randomUUID } from 'node:crypto'
import { MongoClient } from 'mongodb'
import auth from '../api/auth.js'
import businesses from '../api/businesses.js'
import admin from '../api/admin.js'
import vendorApi from '../api/vendor.js'
import { createUser, hashNewPassword } from '../src/server/auth.js'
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

const uri = process.env.TEST_MONGO_URI
test('accounts, roles, independent applications, session revocation and expiry against MongoDB', { skip: !uri }, async t => {
  // Integration tests own a fresh, uniquely named database on a loopback MongoDB server.
  assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?$/)
  process.env.MONGODB_URI = uri
  process.env.MONGODB_DATABASE = 'dweep_test_' + randomUUID().replaceAll('-', '')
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
  const stored = await db.collection('users').findOne({ email: email.toLowerCase() })
  assert.match(stored.passwordHash, /^[a-f0-9]{32}:[a-f0-9]{128}$/)
  assert.equal(stored.password, undefined)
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
  const business = { name: 'Island Inn', location: 'Jetty', category: 'hotel', contact: 'inn@example.org',
    description: 'Guest rooms', ownerId: 'client-selected-owner', status: 'approved' }
  const first = await post(businesses, business, vendor)
  assert.equal(first.code, 201)
  assert.equal(first.body.business.ownerId, stored._id.toString())
  assert.equal(first.body.business.status, 'pending')
  const second = await post(businesses, { ...business, name: 'Jetty Kitchen', category: 'restaurant' }, vendor)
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

  assert.equal((await post(auth, { action: 'logout' }, vendor)).code, 204)
  assert.equal((await call(businesses, { cookie: vendor })).code, 401)
  await db.collection('sessions').updateMany({}, { $set: { expiresAt: new Date(0) } })
  assert.equal((await call(admin, { cookie: operator })).code, 401)
  for (let i = 0; i < 12; i++) {
    assert.equal((await post(auth, { action: 'login', email: 'limits@example.org', password: '' })).code, 401)
  }
  assert.equal((await post(auth, { action: 'login', email: 'limits@example.org', password: '' })).code, 429)
})
