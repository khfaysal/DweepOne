import { HttpError, textField } from './http.js'
export function adminProfileInput(input) {
  const profile = {}
  for (const [key, max] of [['title', 100], ['contact', 150], ['bio', 1000]]) {
    const value = input[key] ?? ''
    if (typeof value !== 'string' || value.trim().length > max) throw new HttpError(400, 'Enter a valid ' + key + '.')
    profile[key] = value.trim()
  }
  return { name: textField(input.name, 'name', 100), adminProfile: profile }
}
export const adminProfileProjection = { name: 1, email: 1, access: 1, createdAt: 1, adminProfile: 1, photo: 1 }
export function publicAdminProfile(record) {
  return { name: record.name, email: record.email, access: record.access || 'owner', createdAt: record.createdAt,
    title: record.adminProfile?.title || '', contact: record.adminProfile?.contact || '', bio: record.adminProfile?.bio || '', photo: record.photo || null }
}
