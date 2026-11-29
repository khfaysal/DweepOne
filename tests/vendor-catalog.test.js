import test from 'node:test'
import assert from 'node:assert/strict'
import { application, inventoryFields, ruleFor, reservationFields } from '../src/server/platform.js'

const room = { kind: 'room', name: 'Sea view', price: 1000, weekendPrice: 1500, capacity: 3, available: true }

test('applications need only category, name and bio; inventory cannot enter the application', () => {
  const result = application({ category: 'hotel', stayCategory: 'hotel-resort', name: 'Island Inn', description: 'A quiet stay.', price: 100, status: 'approved' })
  assert.deepEqual(result, { category: 'hotel', stayCategory: 'hotel-resort', name: 'Island Inn', description: 'A quiet stay.', location: '', contact: '' })
  assert.throws(() => application({ category: 'restaurant', foodCategory: 'restaurant', name: 'Cafe' }), /bio/)
})

test('hotel pricing uses Thursday–Saturday weekends and date overrides take precedence', () => {
  const item = { ...inventoryFields(room, 'hotel'), dates: [{ date: '2027-01-01', price: 1800, capacity: 2, available: false }] }
  // Wednesday through Sunday, spanning all three weekend nights.
  assert.deepEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'].map(date => ruleFor(item, date).price), [1000, 1500, 1800, 1500, 1000])
  assert.equal(ruleFor(item, '2027-01-01').capacity, 2)
  assert.equal(ruleFor(item, '2027-01-01').available, false)
  assert.equal(ruleFor({ ...item, weekendPrice: null }, '2026-12-31').price, 1000)
  assert.equal(ruleFor({ ...item, weekendPrice: 0 }, '2026-12-31').price, 0)
  assert.throws(() => inventoryFields({ ...room, weekendPrice: -1 }, 'hotel'), /weekend price/)
})

test('mixed weekday and weekend stays calculate each night and preserve saved totals after edits', () => {
  const input = { guest: 'Guest', contact: 'Phone', date: '2026-12-30', end: '2027-01-04', quantity: 2 }
  const saved = reservationFields(input, room)
  assert.equal(saved.total, 13000)
  const edited = { ...room, weekendPrice: 2000 }
  assert.equal(reservationFields(input, edited).total, 16000)
  assert.equal(saved.total, 13000)
})

test('menu items validate meal periods, prices and category', () => {
  const menu = { kind: 'menu', name: 'Fish curry', price: 350, available: true, mealPeriods: ['lunch', 'dinner'] }
  assert.deepEqual(inventoryFields(menu, 'restaurant').mealPeriods, ['lunch', 'dinner'])
  for (const mealPeriods of [[], ['midnight'], 'lunch']) {
    assert.throws(() => inventoryFields({ ...menu, mealPeriods }, 'restaurant'), /meal periods/)
  }
  assert.throws(() => inventoryFields({ ...menu, price: -1 }, 'restaurant'), /price/)
  assert.throws(() => inventoryFields(menu, 'hotel'), /inventory type/)
  assert.equal(inventoryFields({ ...menu, mealPeriods: undefined }, 'restaurant').mealPeriods.length, 4)
})

 test('stay applications require a supported category and other services do not inherit one', () => {
  const input = { category: 'hotel', name: 'Island Inn', description: 'Rooms by the sea' }
  for (const stayCategory of [undefined, '', 'group-stay']) assert.throws(() => application({ ...input, stayCategory }), /stay category/)
  for (const stayCategory of ['hotel-resort', 'motel-guesthouse', 'eco-cottage']) assert.equal(application({ ...input, stayCategory }).stayCategory, stayCategory)
  assert.equal(application({ ...input, category: 'restaurant', foodCategory: 'restaurant', stayCategory: 'eco-cottage' }).stayCategory, undefined)
})

 test('food applications require a supported category and stays discard food categories', () => {
  const input = { category: 'restaurant', name: 'Island Kitchen', description: 'Island meals' }
  for (const foodCategory of [undefined, '', 'invalid', {}, ['restaurant']]) assert.throws(() => application({ ...input, foodCategory }), /food category/)
  for (const foodCategory of ['restaurant', 'seafood', 'cafe-tea', 'coconut-fruit', 'meal-plan']) assert.equal(application({ ...input, foodCategory }).foodCategory, foodCategory)
  assert.equal(application({ ...input, category: 'hotel', stayCategory: 'eco-cottage', foodCategory: 'seafood' }).foodCategory, undefined)
})
