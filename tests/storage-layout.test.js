import test from 'node:test'
import assert from 'node:assert/strict'
import { accountCollections, identityRecord } from '../src/server/account-storage.js'
import { mediaFolder } from '../src/server/media-folders.js'
import { profileBusinessType, businessTypes } from '../src/shared/vendor-profile.js'
import { profileInput } from '../src/server/vendor-profile.js'

test('account roles have separate collections and the shared identity index excludes credentials', () => {
  assert.deepEqual(accountCollections, { vendor: 'vendors', super_admin: 'superAdmins', customer: 'clients' })
  const record = identityRecord({ _id: 'id', email: 'user@example.org', role: 'vendor', createdAt: 'date', passwordHash: 'secret', vendorProfile: { contact: 'private' } })
  assert.deepEqual(Object.keys(record).sort(), ['_id', 'createdAt', 'email', 'role'])
})
test('profile and service media paths isolate role, owner and business', () => {
  const owner = 'a'.repeat(24), business = 'b'.repeat(24)
  assert.equal(mediaFolder('vendor', 'profiles', owner), 'dweep/vendors/profiles/' + owner)
  assert.equal(mediaFolder('super_admin', 'profiles', owner), 'dweep/super-admins/profiles/' + owner)
  assert.equal(mediaFolder('super_admin', 'timeline', owner), 'dweep/super-admins/timeline/' + owner)
  assert.equal(mediaFolder('customer', 'profiles', owner), 'dweep/clients/profiles/' + owner)
  assert.equal(mediaFolder('vendor', 'services', owner, business), 'dweep/vendors/services/' + owner + '/' + business)
  assert.throws(() => mediaFolder('customer', 'services', owner, business))
  assert.throws(() => mediaFolder('vendor', 'timeline', owner))
  assert.throws(() => mediaFolder('vendor', 'profiles', '../other'))
})
test('profile themes retain existing categories and map new types to supported applications', () => {
  assert.equal(profileBusinessType({ category: 'hotel' }), 'stay')
  assert.equal(profileBusinessType({ category: 'restaurant' }), 'restaurant')
  assert.equal(profileBusinessType(null), 'other')
  for (const [businessType, theme] of Object.entries(businessTypes)) {
    const profile = profileInput({ businessType })
    assert.equal(profile.category, theme.category)
    assert.equal(profileBusinessType(profile), businessType)
    assert.equal(theme.icons.length, 3)
  }
  assert.throws(() => profileInput({ businessType: 'invalid' }), /business type/)
})
