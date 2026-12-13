import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { hotelDemoTour } from '../src/client/src/hotel-demo-tour.js'

test('the hotel demo has five distinct images and a reversible route through all scenes', async () => {
  const scenes = new Map(hotelDemoTour.scenes.map(scene => [scene.id, scene]))
  const journey = []
  let scene = scenes.get(hotelDemoTour.firstScene)
  while (scene) {
    assert.ok(!journey.includes(scene.id), 'Forward links must not loop')
    if (journey.length) assert.ok(scene.links.some(link => link.direction === 'back' && link.to === journey.at(-1)))
    journey.push(scene.id)
    const next = scene.links.find(link => link.direction === 'forward')
    if (next) assert.ok(scenes.has(next.to), `Missing scene ${next.to}`)
    scene = next && scenes.get(next.to)
  }
  assert.deepEqual(journey, ['exterior', 'reception', 'corridor', 'standard-room', 'deluxe-room'])
  assert.equal(journey.length, scenes.size)

  const images = await Promise.all(hotelDemoTour.scenes.map(async item => {
    const image = await readFile(new URL(item.panorama))
    assert.equal(image.readUInt16BE(0), 0xffd8, `${item.label} must have a JPEG asset`)
    return createHash('sha256').update(image).digest('hex')
  }))
  assert.equal(new Set(images).size, journey.length)
})
