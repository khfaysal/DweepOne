import admin from '../src/server/routes/admin.js'
import publicNotices from '../src/server/routes/travel-notices.js'
import adminNotices from '../src/server/routes/admin-travel-notices.js'

// Reuse the existing function to stay within the deployment function budget.
export default function adminApi(req, res) {
  if (req.query?.travelNotices === 'public') return publicNotices(req, res)
  if (req.query?.travelNotices === 'manage') return adminNotices(req, res)
  return admin(req, res)
}
