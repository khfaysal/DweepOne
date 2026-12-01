import test from 'node:test'
import assert from 'node:assert/strict'
import { mapLocationFields } from '../src/server/platform.js'
import { googleMapsDirections } from '../src/shared/map-location.js'

test('map coordinates are validated as a complete pair and can be cleared', () => {
  assert.deepEqual(mapLocationFields({}), {})
  assert.deepEqual(mapLocationFields({ mapLatitude: '', mapLongitude: ' ' }), { mapLocation: null })
  assert.deepEqual(mapLocationFields({ mapLatitude: '20.6275', mapLongitude: '92.3226' }), { mapLocation: { latitude: 20.6275, longitude: 92.3226 } })
  for (const [mapLatitude, mapLongitude] of [['', 92], [20, undefined], [91, 92], [20, 181], [false, 92], [[], 92], ['invalid', 92], [Infinity, 92]]) {
    assert.throws(() => mapLocationFields({ mapLatitude, mapLongitude }), /map|latitude/)
  }
})

test('Maps uses the saved destination and lets the visitor choose their origin', () => {
  const link = new URL(googleMapsDirections({ latitude: 20.6275, longitude: 92.3226 }))
  assert.equal(link.origin, 'https://www.google.com')
  assert.equal(link.pathname, '/maps/dir/')
  assert.equal(link.searchParams.get('api'), '1')
  assert.equal(link.searchParams.get('destination'), '20.6275,92.3226')
  assert.equal(link.searchParams.has('origin'), false)
  for (const point of [null, {}, { latitude: 20, longitude: 200 }, { latitude: '20', longitude: '92' }]) assert.equal(googleMapsDirections(point), null)
})
