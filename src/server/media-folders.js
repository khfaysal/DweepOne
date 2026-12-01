const roleFolders = Object.freeze({ vendor: 'vendors', super_admin: 'super-admins', customer: 'clients' })
export function mediaFolder(role, purpose, userId, businessId) {
  if (!Object.hasOwn(roleFolders, role) || !['profiles', 'services', 'timeline'].includes(purpose)) throw new Error('Unknown media folder')
  if (!/^[a-f0-9]{24}$/i.test(userId)) throw new Error('Invalid media owner')
  if (purpose === 'services') {
    if (role !== 'vendor' || !/^[a-f0-9]{24}$/i.test(businessId)) throw new Error('Invalid service media owner')
    return 'dweep/vendors/services/' + userId + '/' + businessId
  }
  if (purpose === 'timeline') {
    if (role !== 'super_admin') throw new Error('Invalid timeline media owner')
    return 'dweep/super-admins/timeline/' + userId
  }
  return 'dweep/' + roleFolders[role] + '/profiles/' + userId
}
