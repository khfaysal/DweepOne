import test from 'node:test'
import assert from 'node:assert/strict'
import { profileInput, profileApplication } from '../src/server/vendor-profile.js'
import { profileComplete } from '../src/shared/vendor-profile.js'

const complete = { name: 'Island Inn', ownerName: 'Owner', category: 'hotel', stayCategory: 'hotel-resort', contact: '01700000000', email: 'inn@example.org', location: 'Jetty Road', description: 'Rooms and boat tours' }

test('profiles support drafts, validate details and discard privileged fields', () => {
  assert.equal(profileComplete(profileInput({})), false)
  const profile = profileInput({ ...complete, name: ' Island Inn ', role: 'super_admin', status: 'approved', photo: { url: 'https://example.org/forged.png' } })
  assert.equal(profile.name, 'Island Inn')
  assert.equal(profileComplete(profile), true)
  assert.equal(profile.photo, undefined)
  assert.equal(profile.role, undefined)
  assert.equal(profile.status, undefined)
  for (const input of [{ email: 'invalid' }, { website: 'javascript:alert(1)' }, { contact: {} }, { description: 'a'.repeat(1501) }, { category: 'bad' }]) assert.throws(() => profileInput(input))
})

test('applications reuse saved details, permit overrides and preserve the review snapshot', () => {
  const profile = profileInput(complete)
  const row = profileApplication({ name: 'Boat tours', category: 'other', vendorProfile: { name: 'Forged' }, status: 'approved' }, profile)
  assert.equal(row.contact, complete.contact)
  assert.equal(row.description, complete.description)
  assert.equal(row.name, 'Boat tours')
  assert.equal(row.category, 'other')
  assert.equal(row.status, undefined)
  assert.equal(row.vendorProfile.name, 'Island Inn')
  profile.name = 'Changed later'
  assert.equal(row.vendorProfile.name, 'Island Inn')
  assert.equal(profileApplication({ ...complete, contact: '' }, profile).contact, '')
  assert.equal(profileApplication(complete, null).vendorProfile, null)
  assert.throws(() => profileApplication({}, null), /category/)
})
