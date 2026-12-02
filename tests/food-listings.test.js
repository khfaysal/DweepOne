import test from 'node:test'
import assert from 'node:assert/strict'
import { application } from '../src/server/platform.js'
import { profileApplication } from '../src/server/vendor-profile.js'
import { foodListingTitle, foodCategoryTitle, foodCategoryKey, foodSections } from '../src/shared/food-categories.js'

const restaurant = { category: 'restaurant', name: 'Island Kitchen', description: 'Prepared fresh.', foodCategory: 'biryani' }

test('multiple dishes keep the same restaurant identity and separate menu titles', () => {
  const first = profileApplication({ dishName: 'Chicken biryani', foodCategory: 'biryani' }, restaurant)
  const second = profileApplication({ dishName: 'Grilled fish', foodCategory: 'seafood' }, restaurant)
  assert.equal(first.name, second.name)
  assert.equal(foodListingTitle(first), 'Chicken biryani')
  assert.equal(foodListingTitle(second), 'Grilled fish')
  assert.equal(first.vendorProfile.name, restaurant.name)
  assert.equal(foodListingTitle(application(restaurant)), restaurant.name)
  assert.equal(foodListingTitle({ category: 'hotel', name: 'Island Stay', dishName: 'Old dish' }), 'Island Stay')
})

test('custom food categories validate and group consistently without overwriting standard categories', () => {
  const custom = application({ ...restaurant, dishName: 'Grilled prawns', foodCategory: 'custom', foodCategoryLabel: '  Grilled   dishes  ' })
  assert.equal(custom.foodCategoryLabel, 'Grilled dishes')
  assert.equal(foodCategoryTitle(custom), 'Grilled dishes')
  const alternate = { ...custom, foodCategoryLabel: 'grilled dishes' }
  assert.equal(foodCategoryKey(custom), foodCategoryKey(alternate))
  const sections = foodSections([custom, alternate])
  assert.equal(sections.filter(section => section.id.startsWith('custom-')).length, 1)
  assert.ok(sections.some(section => section.id === 'biryani'))
  assert.ok(sections.some(section => section.id === 'regular-meal'))
  const bengali = application({ ...restaurant, foodCategory: 'custom', foodCategoryLabel: 'ভর্তা' })
  assert.equal(foodCategoryTitle(bengali), 'ভর্তা')
  assert.ok(foodSections([bengali]).some(section => section.id === foodCategoryKey(bengali)))
  for (const foodCategoryLabel of [undefined, '', '  ', {}, 'x'.repeat(61)]) {
    assert.throws(() => application({ ...restaurant, foodCategory: 'custom', foodCategoryLabel }), /food category/)
  }
  for (const dishName of ['', '  ', {}, 'x'.repeat(121)]) {
    assert.throws(() => application({ ...restaurant, dishName }), /dish name/)
  }
  assert.equal(application({ ...custom, foodCategory: 'seafood' }).foodCategoryLabel, '')
})
