import { findAccount } from './account-storage.js'
import { id, application } from './platform.js'
import { HttpError } from './http.js'
import { profileFields, businessTypes } from '../shared/vendor-profile.js'

export function profileInput(input) {
  const profile = {}
  for (const [key, label, max] of profileFields) {
    const value = input[key] ?? ''
    if (typeof value !== 'string' || value.trim().length > max) throw new HttpError(400, 'Enter a valid ' + label.toLowerCase() + '.')
    profile[key] = value.trim()
  }
  profile.category = input.category ?? ''
  if (input.businessType !== undefined) {
    if (!Object.hasOwn(businessTypes, input.businessType)) throw new HttpError(400, 'Choose a business type.')
    profile.businessType = input.businessType
    profile.category = businessTypes[input.businessType].category
  }
  if (!['', 'hotel', 'restaurant', 'other'].includes(profile.category)) throw new HttpError(400, 'Choose a business category.')
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) throw new HttpError(400, 'Enter a valid business email.')
  if (profile.website && !/^https?:\/\/[^\s]+$/i.test(profile.website)) throw new HttpError(400, 'Use a website beginning with https:// or http://.')
  return profile
}
export async function vendorProfile(user) {
  const record = await findAccount({ _id: id(user.id), role: 'vendor' }, { projection: { vendorProfile: 1 } })
  return record?.vendorProfile || null
}
export function profileApplication(input, profile) {
  const defaults = Object.fromEntries(['name', 'category', 'description', 'location', 'contact'].map(key => [key, profile?.[key]]))
  return { ...application({ ...defaults, ...input }), vendorProfile: profile ? structuredClone(profile) : null }
}
