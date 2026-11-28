import test from 'node:test'
import assert from 'node:assert/strict'
import { adminProfileInput, publicAdminProfile } from '../src/server/admin-profile.js'

test('admin profile edits allow personal details without changing access or credentials', () => {
  const result = adminProfileInput({ name: ' Admin ', title: ' Owner ', contact: 'Phone', bio: 'About', role: 'customer', access: 'owner', email: 'changed@example.org', passwordHash: 'bad', photo: { url: 'bad' } })
  assert.deepEqual(result, { name: 'Admin', adminProfile: { title: 'Owner', contact: 'Phone', bio: 'About' } })
  assert.throws(() => adminProfileInput({ name: '' }), /name/)
  assert.throws(() => adminProfileInput({ name: 'Admin', bio: 'a'.repeat(1001) }), /bio/)
  assert.throws(() => adminProfileInput({ name: 'Admin', contact: {} }), /contact/)
})
test('admin profile output exposes display fields only and supports older accounts', () => {
  const result = publicAdminProfile({ name: 'Admin', email: 'admin@example.org', passwordHash: 'secret', epoch: 2, photo: { url: 'https://res.cloudinary.com/test/photo' } })
  assert.equal(result.access, 'owner')
  assert.equal(result.passwordHash, undefined)
  assert.equal(result.epoch, undefined)
  assert.equal(result.bio, '')
  assert.equal(result.photo.url, 'https://res.cloudinary.com/test/photo')
})
