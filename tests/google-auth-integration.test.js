import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID, generateKeyPairSync, sign } from 'node:crypto'
import { MongoClient } from 'mongodb'
import { OAuth2Client } from 'google-auth-library'
import { createUser } from '../src/server/auth.js'
import { closeDatabase } from '../src/server/database.js'
import auth from '../api/auth.js'
import { call } from './api-client.js'

const uri = process.env.TEST_MONGO_URI
test('Google creates only clients, binds login to one browser, preserves existing accounts and requires explicit linking', { skip: !uri }, async t => {
  if (process.env.TEST_ALLOW_REMOTE !== '1') assert.match(uri, /^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?$/)
  process.env.MONGODB_URI = uri
  process.env.MONGODB_DATABASE = 'dweep_test_' + randomUUID().replaceAll('-', '').slice(0, 24)
  process.env.GOOGLE_CLIENT_ID = '123-test.apps.googleusercontent.com'
  const dbClient = new MongoClient(uri), db = dbClient.db(process.env.MONGODB_DATABASE)
  t.after(async () => { try { await db.dropDatabase() } finally { await dbClient.close(); await closeDatabase() } })
  const keys = generateKeyPairSync('rsa', { modulusLength: 2048 })
  t.mock.method(OAuth2Client.prototype, 'getFederatedSignonCertsAsync', async () => ({ certs: { test: keys.publicKey.export({ type: 'spki', format: 'pem' }) } }))
  function credential(nonce, changes = {}) {
    const now = Math.floor(Date.now() / 1000)
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'test' })).toString('base64url')
    const body = Buffer.from(JSON.stringify({ sub: 'google-1', email: 'client@gmail.com', name: 'Client', email_verified: true, nonce, aud: process.env.GOOGLE_CLIENT_ID, iss: 'https://accounts.google.com', iat: now, exp: now + 600, ...changes })).toString('base64url')
    const data = header + '.' + body
    return data + '.' + sign('RSA-SHA256', Buffer.from(data), keys.privateKey).toString('base64url')
  }
  const headers = { 'x-dweep-panel': 'client' }
  const post = (body, cookie) => call(auth, { method: 'POST', headers, body, cookie })
  const cookieOf = result => result.headers['Set-Cookie'].split(';')[0]
  async function challenge(link = false, session) {
    const result = await post({ action: 'google-challenge', link }, session)
    assert.equal(result.code, 200)
    assert.match(result.headers['Set-Cookie'], /HttpOnly; SameSite=Lax/)
    return { nonce: result.body.nonce, cookie: [session, cookieOf(result)].filter(Boolean).join('; ') }
  }
  const first = await challenge()
  assert.equal((await post({ action: 'google', credential: credential(first.nonce) })).code, 401)
  assert.equal((await post({ action: 'google', credential: credential('b'.repeat(64)) }, first.cookie)).code, 401)
  const logged = await post({ action: 'google', credential: credential(first.nonce), role: 'super_admin' }, first.cookie)
  assert.equal(logged.code, 200)
  assert.equal(logged.body.user.role, 'customer')
  const customerId = logged.body.user.id
  assert.equal((await post({ action: 'google', credential: credential(first.nonce) }, first.cookie)).code, 401)
  assert.equal((await call(auth, { headers, cookie: cookieOf(logged) })).body.user.id, customerId)
  assert.equal((await call(auth, { headers: { 'x-dweep-panel': 'vendor' }, cookie: cookieOf(logged) })).body.user, null)
  const again = await challenge()
  assert.equal((await post({ action: 'google', credential: credential(again.nonce, { email: 'new-email@gmail.com' }) }, again.cookie)).body.user.id, customerId)
  assert.equal(await db.collection('clients').countDocuments(), 1)
  const password = 'existing client password'
  const existing = await createUser({ email: 'existing@gmail.com', name: 'Existing', password }, 'customer')
  const attempt = await challenge()
  const profile = { sub: 'google-2', email: 'existing@gmail.com' }
  assert.equal((await post({ action: 'google', credential: credential(attempt.nonce, profile) }, attempt.cookie)).code, 409)
  assert.equal(await db.collection('googleIdentities').countDocuments({ _id: profile.sub }), 0)
  const passwordLogin = await post({ action: 'login', email: profile.email, password })
  assert.equal(passwordLogin.code, 200)
  const linking = await challenge(true, cookieOf(passwordLogin))
  assert.equal((await post({ action: 'google', credential: credential(linking.nonce, profile) }, linking.cookie)).code, 401)
  const connected = await post({ action: 'google-link', credential: credential(linking.nonce, profile) }, linking.cookie)
  assert.equal(connected.code, 200)
  assert.equal(connected.body.user.id, existing.id)
  const linkedLogin = await challenge()
  assert.equal((await post({ action: 'google', credential: credential(linkedLogin.nonce, profile) }, linkedLogin.cookie)).body.user.id, existing.id)
  await createUser({ email: 'owner@gmail.com', name: 'Owner', password }, 'vendor')
  const staff = await challenge()
  assert.equal((await post({ action: 'google', credential: credential(staff.nonce, { sub: 'google-owner', email: 'owner@gmail.com' }) }, staff.cookie)).code, 409)
  await db.collection('clients').updateOne({ email: 'client@gmail.com' }, { $set: { disabled: true } })
  const disabled = await challenge()
  assert.equal((await post({ action: 'google', credential: credential(disabled.nonce) }, disabled.cookie)).code, 403)
  const expired = await challenge()
  await db.collection('googleLoginChallenges').updateMany({}, { $set: { expiresAt: new Date(0) } })
  assert.equal((await post({ action: 'google', credential: credential(expired.nonce) }, expired.cookie)).code, 401)
})
