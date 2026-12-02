import test from 'node:test'
import assert from 'node:assert/strict'
import { listingPhotoUrls } from '../src/shared/listing-photos.js'

const cover = { cloudinaryPublicId: 'dweep/vendors/services/cover', url: 'https://res.cloudinary.com/example/image/upload/cover.jpg', width: 800, height: 600 }
const second = { ...cover, url: 'https://res.cloudinary.com/example/image/upload/second.jpg' }

test('client and staff galleries resolve Cloudinary metadata into the actual image URLs', () => {
  assert.deepEqual(listingPhotoUrls({ photo: cover, photos: [cover, second] }), [cover.url, second.url])
  assert.deepEqual(listingPhotoUrls({ photo: cover }), [cover.url])
  assert.deepEqual(listingPhotoUrls({ photos: [cover.url, second] }), [cover.url, second.url])
})

test('empty or malformed galleries fall back to the cover without producing broken object URLs', () => {
  for (const photos of [undefined, [], [null, {}, { url: 123 }], 'invalid']) {
    assert.deepEqual(listingPhotoUrls({ photos, photo: cover }), [cover.url])
  }
  assert.deepEqual(listingPhotoUrls({}), [])
  assert.deepEqual(listingPhotoUrls({ photos: [cover, cover.url, second, { url: 'javascript:alert(1)' }] }), [cover.url, second.url])
})
