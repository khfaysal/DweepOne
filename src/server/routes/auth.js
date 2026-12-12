import { handleGoogleAuth } from '../google-auth.js'
import { findAccount, updateAccount } from '../account-storage.js'
import { id } from '../platform.js'
import { digest, formatOf, InputError, maxBytes, uploadAsset } from '../images.js'
import { mediaFolder } from '../media-folders.js'
import { requireRole, sessionPanel, checkPanelRole, authenticate, createUser, limitAttempts, normalizeEmail, sessionUser, signIn, signOut } from '../auth.js'
import { endpoint, HttpError } from '../http.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  sessionPanel(req)
  if ((req.method === 'GET' && req.query.view === 'google') || (req.method === 'POST' && ['google-challenge', 'google', 'google-link'].includes(req.body.action))) return handleGoogleAuth(req, res)
  if (req.method === 'GET' && req.query.view === 'profile') {
    const user = await requireRole(req, 'customer')
    const record = await findAccount({ _id: id(user.id), role: 'customer' }, { projection: { photo: 1 } })
    return res.status(200).json({ profile: { photo: record?.photo || null } })
  }
  if (req.method === 'POST' && req.body.action === 'profilePhoto') {
    const user = await requireRole(req, 'customer')
    const data = req.body.data
    if (typeof data !== 'string' || data.length > Math.ceil(maxBytes / 3) * 4) throw new HttpError(400, 'Choose an image up to 3 MiB.')
    const bytes = Buffer.from(data, 'base64')
    if (bytes.toString('base64') !== data) throw new HttpError(400, 'Invalid image.')
    let format
    try { format = formatOf(bytes) } catch (error) { if (error instanceof InputError) throw new HttpError(400, error.message); throw error }
    const folder = mediaFolder('customer', 'profiles', user.id)
    const photo = await uploadAsset(bytes, format, user.name, folder + '/' + digest(bytes), folder)
    await updateAccount({ _id: id(user.id), role: 'customer' }, { $set: { photo } })
    return res.status(200).json({ profile: { photo } })
  }
  if (req.method === 'GET') return res.status(200).json({ user: await sessionUser(req) })
  const { action, role, password } = req.body
  if (action === 'logout') {
    await signOut(req, res)
    return res.status(204).end()
  }
  if (!['register', 'login'].includes(action)) throw new HttpError(400, 'Unknown account action.')
  const email = normalizeEmail(req.body.email)
  if (action === 'register' && !['customer', 'vendor'].includes(role)) throw new HttpError(400, 'Choose a customer or vendor account.')
  if (action === 'register') checkPanelRole(req, role)
  await limitAttempts(req, action, email)
  if (action === 'register') {
    const user = await createUser(req.body, role)
    return res.status(201).json({ user })
  }
  const user = await authenticate(email, password)
  return res.status(200).json({ user: await signIn(req, res, user) })
})
