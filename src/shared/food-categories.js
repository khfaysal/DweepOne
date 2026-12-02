export const foodCategories = [
  { id: 'biryani', title: 'Biryani', icon: 'meal', description: 'Biryani dishes from island kitchens.' },
  { id: 'regular-meal', title: 'Regular Meals', icon: 'meal', description: 'Everyday meals prepared by local restaurants.' },
  { id: 'restaurant', title: 'Restaurants', icon: 'restaurant', description: 'Local meals and familiar favourites, from breakfast to dinner.' },
  { id: 'seafood', title: 'Fresh Seafood', icon: 'fish', description: 'Discover island kitchens serving the catch of the day.' },
  { id: 'cafe-tea', title: 'Cafés & Tea', icon: 'cafe', description: 'A cup of tea, a light bite and a moment to slow down.' },
  { id: 'coconut-fruit', title: 'Coconut & Fruit', icon: 'coconut', description: 'Fresh island refreshments from local stalls and vendors.' },
  { id: 'meal-plan', title: 'Meal Plans', icon: 'meal', description: 'Arrange meals for your stay, family or travelling group.' },
]

// Older listings keep their existing restaurant title until a vendor adds a dish name.
export const foodListingTitle = listing => listing.category === 'restaurant' && listing.dishName ? listing.dishName : listing.name
export const foodCategoryTitle = listing => listing.foodCategory === 'custom'
  ? listing.foodCategoryLabel || 'Other food & drinks'
  : foodCategories.find(category => category.id === listing.foodCategory)?.title || 'Food & Drinks'
export const foodCategoryKey = listing => listing.foodCategory === 'custom'
  ? 'custom-' + encodeURIComponent((listing.foodCategoryLabel || '').trim().replace(/\s+/g, ' ').toLowerCase())
  : listing.foodCategory

export function foodSections(listings) {
  const sections = [...foodCategories]
  for (const listing of listings) {
    if (listing.foodCategory !== 'custom' || !listing.foodCategoryLabel) continue
    const id = foodCategoryKey(listing)
    if (!sections.some(section => section.id === id)) sections.push({ id, title: foodCategoryTitle(listing), icon: 'meal', description: 'Dishes and drinks shared by island vendors.' })
  }
  return sections
}
