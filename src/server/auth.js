import { findAccount, insertAccount } from './account-storage.js'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { passwordLimits } from '../shared/password-policy.js'
import { collection } from './database.js'
import { HttpError, textField } from './http.js'

const derive = promisify(scrypt)
const hash = value => createHash('sha256').update(value).digest('hex')
const sessionSeconds = 7 * 24 * 60 * 60
const expiryIndex = [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }]
const sessions = () => collection('sessions', expiryIndex)

export function normalizeEmail(input) {
  const email = textField(input, 'email address', 254).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address.')
  return email
}

function publicUser({ _id, name, email, role, access }) {
  return { id: _id.toString(), name, email, role, ...(role === 'super_admin' && { access: access || 'owner' }) }
}

function passwordKey(password, salt) {
  return derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
}

export async function hashNewPassword(password, role) {
  const { min, max } = passwordLimits(role)
  if (typeof password !== 'string' || password.length < min || password.length > max) {
    throw new HttpError(400, `Use a password of ${min} to ${max} characters.`)
  }
  const salt = randomBytes(16).toString('hex')
  const key = await passwordKey(password, salt)
  return salt + ':' + key.toString('hex')
}

export async function createUser(input, role, { access, session } = {}) {
  const email = normalizeEmail(input.email)
  const name = textField(input.name, 'name', 100)
  const passwordHash = await hashNewPassword(input.password, role)
  const record = { email, name, role, passwordHash, createdAt: new Date() }
  try {
    if (role === 'super_admin' && access) record.access = access
    return publicUser(await insertAccount(record, session))
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'An account already uses this email address.')
    throw error
  }
}

// Shared across serverless instances. Fixed windows also expire automatically in MongoDB.
export async function limitAttempts(req, action, email) {
  const counters = await collection('authAttempts', expiryIndex)
  const windowMs = 15 * 60 * 1000
  const window = Math.floor(Date.now() / windowMs)
  const expiresAt = new Date((window + 1) * windowMs)
  const address = process.env.VERCEL === '1'
    ? req.headers['x-vercel-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress
    : req.socket?.remoteAddress
  for (const [scope, value, limit] of [['ip', address || 'unknown', 60], ...(email ? [['email', email, 12]] : [])]) {
    const _id = hash([action, scope, value, window].join(':'))
    const result = await counters.findOneAndUpdate({ _id }, { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, returnDocument: 'after' })
    if (result.count > limit) throw new HttpError(429, 'Too many attempts. Try again in 15 minutes.')
  }
}

export async function authenticate(email, password) {
  if (typeof password !== 'string' || password.length > 128 || !password.length) {
    throw new HttpError(401, 'Incorrect email or password.')
  }
  const user = await findAccount({ email })
  const [salt, expected] = user?.passwordHash?.split(':') || ['missing-account', '00'.repeat(64)]
  const actual = await passwordKey(password, salt)
  if (!timingSafeEqual(actual, Buffer.from(expected, 'hex')) || !user) throw new HttpError(401, 'Incorrect email or password.')
  if (user.disabled) throw new HttpError(403, 'This account has been suspended.')
  return user
}

const panelRoles = { client: 'customer', vendor: 'vendor', 'super-admin': 'super_admin' }

export function sessionPanel(req) {
  const panel = req.headers['x-dweep-panel']
  if (panel === undefined) return null // Compatibility for existing API clients.
  if (typeof panel !== 'string' || !Object.hasOwn(panelRoles, panel)) throw new HttpError(400, 'Unknown account panel.')
  return panel
}

export function checkPanelRole(req, role) {
  const panel = sessionPanel(req)
  if (panel && panelRoles[panel] !== role) throw new HttpError(403, 'Use an account registered for this panel.')
}

function cookieName(req) {
  const base = process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'preview' || process.env.VERCEL_ENV === 'production'
    ? '__Host-dweep_session' : 'dweep_session'
  const panel = sessionPanel(req)
  return base + (panel ? '_' + panel : '')
}

function sessionCookie(req, token, seconds) {
  const name = cookieName(req)
  return name + '=' + token + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' + seconds + (name.startsWith('__Host-') ? '; Secure' : '')
}

function sessionId(req) {
  const prefix = cookieName(req) + '='
  const token = req.headers.cookie?.split(';').map(item => item.trim()).find(item => item.startsWith(prefix))?.slice(prefix.length)
  return token && /^[a-f0-9]{64}$/.test(token) ? hash(token) : null
}

export async function signIn(req, res, user) {
  // Replace only the session belonging to the requested panel.
  checkPanelRole(req, user.role)
  await revokeSession(req)
  const token = randomBytes(32).toString('hex')
  await (await sessions()).insertOne({ _id: hash(token), userId: user._id, panel: sessionPanel(req), epoch: user.epoch || 0, expiresAt: new Date(Date.now() + sessionSeconds * 1000) })
  res.setHeader('Set-Cookie', sessionCookie(req, token, sessionSeconds))
  return publicUser(user)
}

async function revokeSession(req) {
  const id = sessionId(req)
  if (id) await (await sessions()).deleteOne({ _id: id })
}

export async function signOut(req, res) {
  await revokeSession(req)
  res.setHeader('Set-Cookie', sessionCookie(req, '', 0))
}

export async function sessionUser(req) {
  const id = sessionId(req)
  if (!id) return null
  const session = await (await sessions()).findOne({ _id: id, expiresAt: { $gt: new Date() } })
  if (!session || (session.panel ?? null) !== sessionPanel(req)) return null
  const user = await findAccount({ _id: session.userId }, { projection: { passwordHash: 0 } })
  if (user && sessionPanel(req) && panelRoles[sessionPanel(req)] !== user.role) return null
  return user && !user.disabled && (user.epoch || 0) === (session.epoch || 0) ? publicUser(user) : null
}

export async function requireRole(req, role) {
  const user = await sessionUser(req)
  if (!user) throw new HttpError(401, 'Please sign in.')
  if (user.role !== role) throw new HttpError(403, 'Your account cannot access this area.')
  return user
}
