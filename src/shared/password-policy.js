export function passwordLimits(role) {
  if (role === 'vendor' || role === 'super_admin') return { min: 8, max: 32 }
  return { min: 12, max: 128 }
}
