import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { OAuth2Client } from 'google-auth-library'
import { collection, transaction } from './database.js'
import { findAccount, insertAccount, prepareAccounts } from './account-storage.js'
import { checkPanelRole, normalizeEmail, requireRole, signIn, limitAttempts } from './auth.js'
import { id } from './platform.js'
import { HttpError } from './http.js'

const verifier = new OAuth2Client()
const digest = value => createHash('sha256').update(value).digest('hex')
const challenges = () => collection('googleLoginChallenges', [{ key: { expiresAt: 1 }, expireAfterSeconds: 0 }])
const identities = () => collection('googleIdentities', [{ key: { userId: 1 }, unique: true }])
const secure = () => process.env.NODE_ENV === 'production' || ['preview', 'production'].includes(process.env.VERCEL_ENV)
const cookieName = () => secure() ? '__Host-dweep_google' : 'dweep_google'
const cookieValue = req => req.headers.cookie?.split(';').map(value => value.trim()).find(value => value.startsWith(cookieName() + '='))?.slice(cookieName().length + 1)
const challengeCookie = (nonce, seconds) => `${cookieName()}=${nonce}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${seconds}${secure() ? '; Secure' : ''}`

export function googleClientId() {
  const value = process.env.GOOGLE_CLIENT_ID?.trim()
  return value && /^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(value) ? value : null
}

export async function verifyGoogleCredential(credential, nonce, clientId = googleClientId(), client = verifier) {
  if (!clientId) throw new HttpError(503, 'Google sign-in is not configured yet. Use email sign-in for now.')
  if (typeof credential !== 'string' || credential.length > 16000 || typeof nonce !== 'string' || !/^[a-f0-9]{64}$/.test(nonce)) throw new HttpError(401, 'Restart Google sign-in and try again.')
  let payload
  try { payload = (await client.verifyIdToken({ idToken: credential, audience: clientId })).getPayload() }
  catch { throw new HttpError(401, 'Google could not verify this sign-in. Please try again.') }
  if (!payload || typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 255 || payload.email_verified !== true ||
      typeof payload.nonce !== 'string' || !/^[a-f0-9]{64}$/.test(payload.nonce) || !timingSafeEqual(Buffer.from(payload.nonce), Buffer.from(nonce)) ||
      !['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss) || payload.aud !== clientId || !Number.isFinite(payload.exp) || payload.exp * 1000 <= Date.now()) {
    throw new HttpError(401, 'Google could not verify this sign-in. Please try again.')
  }
  return { sub: payload.sub, email: normalizeEmail(payload.email), name: typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim().slice(0, 100) : payload.email.split('@')[0].slice(0, 100) }
}

export async function resolveGoogleAccount(profile, linkUser = null) {
  await prepareAccounts()
  const links = await identities()
  try {
    return await transaction(async session => {
      const linked = await links.findOne({ _id: profile.sub }, { session })
      if (linkUser) {
        const account = await findAccount({ _id: id(linkUser.id), role: 'customer' }, { session })
        if (!account || account.disabled || account.email !== profile.email) throw new HttpError(403, 'Choose the Google account with the same email as your client account.')
        if (linked && !linked.userId.equals(account._id)) throw new HttpError(409, 'This Google account is already connected to another client.')
        if (!linked) await links.insertOne({ _id: profile.sub, userId: account._id, createdAt: new Date() }, { session })
        return account
      }
      if (linked) {
        const account = await findAccount({ _id: linked.userId, role: 'customer' }, { session })
        if (!account || account.disabled) throw new HttpError(403, 'This client account is unavailable.')
        return account
      }
      // Never link an existing password/staff account merely because emails match.
      if (await findAccount({ email: profile.email }, { session })) throw new HttpError(409, 'This email already has an account. Sign in with its password, then connect Google from your client account.')
      const account = await insertAccount({ name: profile.name, email: profile.email, role: 'customer', createdAt: new Date(), authProvider: 'google' }, session)
      await links.insertOne({ _id: profile.sub, userId: account._id, createdAt: new Date() }, { session })
      return account
    })
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'An account or Google connection already exists. Restart sign-in and try again.')
    throw error
  }
}

export async function handleGoogleAuth(req, res) {
  checkPanelRole(req, 'customer')
  const clientId = googleClientId()
  if (req.method === 'GET') return res.status(200).json({ clientId })
  if (!clientId) throw new HttpError(503, 'Google sign-in is not configured yet. Use email sign-in for now.')
  const action = req.body.action
  const linking = action === 'google-link' || (action === 'google-challenge' && req.body.link === true)
  const user = linking ? await requireRole(req, 'customer') : null
  await limitAttempts(req, action, null)
  const table = await challenges()
  if (action === 'google-challenge') {
    const nonce = randomBytes(32).toString('hex')
    const previous = cookieValue(req)
    if (previous && /^[a-f0-9]{64}$/.test(previous)) await table.deleteOne({ _id: digest(previous) })
    await table.insertOne({ _id: digest(nonce), userId: user?.id || null, link: linking, expiresAt: new Date(Date.now() + 600000) })
    res.setHeader('Set-Cookie', challengeCookie(nonce, 600))
    return res.status(200).json({ nonce, clientId })
  }
  const nonce = cookieValue(req)
  const profile = await verifyGoogleCredential(req.body.credential, nonce, clientId)
  const challenge = await table.findOneAndDelete({ _id: digest(nonce), link: linking, userId: user?.id || null, expiresAt: { $gt: new Date() } })
  if (!challenge) throw new HttpError(401, 'Google sign-in expired or was already used. Please try again.')
  const account = await resolveGoogleAccount(profile, user)
  // Reuse panel-scoped, HttpOnly sessions and the existing disabled-account checks.
  return res.status(200).json({ user: await signIn(req, res, account) })
}
