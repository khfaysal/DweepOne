import { useEffect, useState } from 'react'
import { passwordLimits } from '../../password-policy.js'
import { request } from '../request'
import { accountLink, panelLink } from '../links'
import './account.css'

const signInTitle = { client: 'Sign in', vendor: 'Vendor sign in', 'super-admin': 'Super admin sign in' }
const home = { customer: 'account', vendor: 'vendor/dashboard', super_admin: 'admin/dashboard' }
export const accountRoutes = ['login', 'register', 'account']

function Credentials({ registrationRole, onLogin }) {
  const [created, setCreated] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { min, max } = passwordLimits(registrationRole)
  const signingUp = Boolean(registrationRole) && !created

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    setBusy(true)
    setError('')
    try {
      if (signingUp) {
        await request('auth', { ...values, action: 'register', role: registrationRole })
        form.elements.password.value = ''
        setCreated(true)
      } else {
        const { user } = await request('auth', { ...values, action: 'login' })
        onLogin(user)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <h1>{signingUp ? (registrationRole === 'vendor' ? 'Create a vendor account' : 'Create an account') : signInTitle[import.meta.env.PANEL]}</h1>
    {created && <p role="status">Your account is ready. Sign in to continue.</p>}
    <form onSubmit={submit}>
      {signingUp && <label>Your name<input name="name" autoComplete="name" required maxLength="100" /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" /></label>
      <label>Password<input name="password" type="password" autoComplete={signingUp ? 'new-password' : 'current-password'}
        minLength={signingUp ? min : 1} maxLength={signingUp ? max : 128} required />
        {signingUp && <small>Use {min}–{max} characters.</small>}</label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : signingUp ? 'Create account' : 'Sign in'}</button>
    </form>
    <nav aria-label="Account options">
      {signingUp ? <a href={accountLink(registrationRole === 'vendor' ? home.vendor : 'login')}>Sign in to an existing account</a> :
        <><a href={accountLink('register')}>Create a customer account</a><a href={accountLink('vendor/register')}>Register as a vendor</a></>}
    </nav>
  </>
}

export function Account({ route, registrationRole, workspace: Workspace }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    request('auth').then(({ user }) => {
      if (active) setUser(user)
    }).catch(err => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [route, retry])

  async function logout() {
    setBusy(true)
    try {
      await request('auth', { action: 'logout' })
      setUser(null)
      if (import.meta.env.SAME_ORIGIN_PANELS && import.meta.env.PANEL !== 'client') {
        window.location.replace(import.meta.env.BASE_URL)
      } else {
        window.location.hash = '/login'
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const dashboard = user && home[user.role]
  const onLogin = account => {
    if (route === home[account.role]) {
      setRetry(value => value + 1)
    } else {
      window.location.assign(accountLink(home[account.role]))
    }
  }
  let content
  if (loading) content = <p role="status">Loading account…</p>
  else if (error) content = <><p role="alert">{error}</p><button onClick={() => setRetry(retry + 1)}>Retry</button></>
  else if (!user) content = <Credentials registrationRole={registrationRole} onLogin={onLogin} />
  else if (dashboard === route && Workspace) return <Workspace user={user} logout={logout} signingOut={busy} />
  else content = <>
    <h1>Your account</h1>
    <p>Signed in as <strong>{user.name}</strong><br />{user.email}</p>
    {dashboard !== route && <p><a href={accountLink(dashboard)}>Open your {user.role === 'super_admin' ? 'admin' : user.role} account</a></p>}
    <button type="button" className="account-signout" onClick={logout} disabled={busy}>Sign out</button>
  </>

  return <main className="account-page">
    <div className="account-shell"><header><a href={panelLink('client', '#home')}>← Back to the island</a><span>DWEEP ONE</span></header>
      <div className="account-card">{content}</div>
    </div>
  </main>
}
