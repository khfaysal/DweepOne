import test from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { OAuth2Client } from 'google-auth-library'
import { googleClientId, verifyGoogleCredential } from '../src/server/google-auth.js'
import auth from '../api/auth.js'
import { call } from './api-client.js'

const clientId = '123-test.apps.googleusercontent.com'
const nonce = 'a'.repeat(64)
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const client = new OAuth2Client()
client.getFederatedSignonCertsAsync = async () => ({ certs: { test: publicKey.export({ type: 'spki', format: 'pem' }) } })
function token(changes = {}) {
  const now = Math.floor(Date.now() / 1000)
  const payload = { sub: 'google-subject-123', email: 'visitor@gmail.com', email_verified: true, name: 'Visitor', nonce, aud: clientId, iss: 'https://accounts.google.com', iat: now, exp: now + 600, ...changes }
  const parts = [Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'test' })).toString('base64url'), Buffer.from(JSON.stringify(payload)).toString('base64url')]
  const signed = parts.join('.')
  return signed + '.' + sign('RSA-SHA256', Buffer.from(signed), privateKey).toString('base64url')
}

test('Google verification checks signature, audience, issuer, expiration, verified email and browser nonce', async () => {
  assert.deepEqual(await verifyGoogleCredential(token(), nonce, clientId, client), { sub: 'google-subject-123', email: 'visitor@gmail.com', name: 'Visitor' })
  for (const changes of [{ aud: 'other.apps.googleusercontent.com' }, { iss: 'https://attacker.example' }, { exp: Math.floor(Date.now() / 1000) - 1 }, { email_verified: false }, { email_verified: 'true' }, { nonce: 'b'.repeat(64) }, { nonce: 'é'.repeat(64) }, { sub: '' }, { email: 'invalid' }, { iat: Math.floor(Date.now() / 1000) + 3600 }]) {
    await assert.rejects(verifyGoogleCredential(token(changes), nonce, clientId, client))
  }
  const valid = token(), parts = valid.split('.')
  parts[1] = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(parts[1], 'base64url')), email: 'forged@gmail.com' })).toString('base64url')
  await assert.rejects(verifyGoogleCredential(parts.join('.'), nonce, clientId, client), /verify/)
  for (const credential of ['', 'not-a-token', 'a'.repeat(16001)]) await assert.rejects(verifyGoogleCredential(credential, nonce, clientId, client))
  await assert.rejects(verifyGoogleCredential(valid, undefined, clientId, client), /Restart/)
})

test('Google configuration is optional and Google routes reject staff panels and cross-origin writes', async t => {
  const previous = process.env.GOOGLE_CLIENT_ID
  t.after(() => { if (previous === undefined) delete process.env.GOOGLE_CLIENT_ID; else process.env.GOOGLE_CLIENT_ID = previous })
  delete process.env.GOOGLE_CLIENT_ID
  assert.equal(googleClientId(), null)
  assert.deepEqual((await call(auth, { query: { view: 'google' }, headers: { 'x-dweep-panel': 'client' } })).body, { clientId: null })
  assert.equal((await call(auth, { method: 'POST', body: { action: 'google-challenge' }, headers: { 'x-dweep-panel': 'client' } })).code, 503)
  process.env.GOOGLE_CLIENT_ID = clientId
  assert.equal(googleClientId(), clientId)
  for (const panel of ['vendor', 'super-admin']) assert.equal((await call(auth, { method: 'POST', body: { action: 'google' }, headers: { 'x-dweep-panel': panel } })).code, 403)
  assert.equal((await call(auth, { method: 'POST', body: { action: 'google-challenge' }, headers: { 'x-dweep-panel': 'client', origin: 'https://attacker.example' } })).code, 403)
  assert.equal((await call(auth, { method: 'POST', body: { action: 'google-link' }, headers: { 'x-dweep-panel': 'client' } })).code, 401)
})
