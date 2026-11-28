import { sessionPanel, checkPanelRole, authenticate, createUser, limitAttempts, normalizeEmail, sessionUser, signIn, signOut } from '../auth.js'
import { endpoint, HttpError } from '../http.js'

export default endpoint(['GET', 'POST'], async (req, res) => {
  sessionPanel(req)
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
