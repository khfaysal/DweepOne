import GoogleSignIn from './GoogleSignIn'
import { useEffect, useState } from 'react'
import { passwordLimits } from '../password-policy.js'
import { request } from '../request'
import { accountLink, panelLink } from '../links'
import './account.css'
import islandImage from '../../client/src/assets/saint-martin-hero.png'
import vendorImage from '../../client/src/assets/contact-directory/vendor-illustration.png'

const panel = import.meta.env.PANEL
const isAdmin = panel === 'super-admin'
const isPortal = isAdmin || panel === 'vendor'

const signInTitle = { client: 'Sign in', vendor: 'Vendor sign in', 'super-admin': 'Super admin sign in' }
const home = { customer: 'account', vendor: 'vendor/dashboard', super_admin: 'admin/dashboard' }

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
    {isPortal && <p className="portal-eyebrow">{isAdmin ? 'ADMINISTRATION' : 'VENDOR PORTAL'}</p>}
    <h1>{signingUp ? (registrationRole === 'vendor' ? 'Create a vendor account' : 'Create an account') : signInTitle[import.meta.env.PANEL]}</h1>
    {isPortal && <p className="portal-intro">{isAdmin ? 'Welcome back. Sign in to manage your island community.' : signingUp ? 'Join the island’s business community. Business listings are reviewed by an administrator before approval.' : 'Welcome back. Your business on the island starts here.'}</p>}
    {created && <p role="status">Your account is ready. Sign in to continue.</p>}
    {!isPortal && <><GoogleSignIn onLogin={onLogin}/><p className="account-divider">Or use email and password</p></>}
    <form onSubmit={submit}>
      {signingUp && <label>Your name<input name="name" autoComplete="name" required maxLength="100" /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" /></label>
      <label>Password<input name="password" type="password" autoComplete={signingUp ? 'new-password' : 'current-password'}
        minLength={signingUp ? min : 1} maxLength={signingUp ? max : 128} required />
        {signingUp && <small>Use {min}–{max} characters.</small>}</label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : signingUp ? 'Create account' : 'Sign in'}</button>
    </form>
    {import.meta.env.PANEL !== 'super-admin' && <nav aria-label="Account options">
      {signingUp ? <a href={accountLink(registrationRole === 'vendor' ? home.vendor : 'login')}>Sign in to an existing account</a> :
        <><a href={accountLink(import.meta.env.PANEL === 'vendor' ? 'vendor/register' : 'register')}>{import.meta.env.PANEL === 'vendor' ? 'Register as a vendor' : 'Create a customer account'}</a>{import.meta.env.PANEL !== 'vendor' && <a href={accountLink('vendor/register')}>Register as a vendor</a>}</>}
    </nav>}
    {isAdmin && <p className="portal-access-note">Access is reserved for invited administrators. Contact your administrator if you need an account.</p>}
  </>
}

export function Account({ route, registrationRole, workspace: Workspace, children }) {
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
    if (import.meta.env.PANEL === 'client' && account.role === 'customer') {
      window.location.assign(accountLink('home'))
      return
    }
    if (route === home[account.role]) {
      setRetry(value => value + 1)
    } else {
      window.location.assign(accountLink(home[account.role]))
    }
  }
  useEffect(() => {
    if (import.meta.env.PANEL === 'client' && user?.role === 'customer' && ['login', 'register'].includes(route)) {
      window.location.replace(accountLink('home'))
    }
  }, [user, route])
  let content
  if (loading) content = <p role="status">Loading account…</p>
  else if (error) content = <><p role="alert">{error}</p><button onClick={() => setRetry(retry + 1)}>Retry</button></>
  else if (!user) content = <Credentials registrationRole={registrationRole} onLogin={onLogin} />
  else if (dashboard === route && Workspace) return <Workspace user={user} logout={logout} signingOut={busy} />
  else content = <>
    <h1>Your account</h1>
    <p>Signed in as <strong>{user.name}</strong><br />{user.email}</p>
    {dashboard !== route && <p><a href={accountLink(dashboard)}>Open your {user.role === 'super_admin' ? 'admin' : user.role} account</a></p>}
    {user.role === 'customer' && <><GoogleSignIn link/>{children?.(user)}</>}
    <button type="button" className="account-signout" onClick={logout} disabled={busy}>Sign out</button>
  </>

  if (isPortal) return <main className={`account-page portal-page ${isAdmin ? 'portal-admin' : 'portal-vendor'}`}>
    <div className="portal-particles" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
    <div className="portal-shell">
      <header className="portal-header"><a href={panelLink('client', '#home')}>Back to the island</a><span>DWEEP ONE<span className="portal-brand-detail">SAINT MARTIN’S ISLAND</span></span></header>
      <div className="portal-layout">
        <aside className="portal-scene" aria-label={isAdmin ? 'Super admin portal' : 'Vendor portal'}>
          <img src={isAdmin ? islandImage : vendorImage} alt={isAdmin ? 'A view of Saint Martin’s Island and its surrounding sea' : 'Local vendors preparing seafood at an island market'} />
          <div className="portal-scene-shade" />
          <span className="portal-scene-tag">{isAdmin ? 'SUPER ADMIN' : 'ISLAND PARTNERS'}</span>
          <div className="portal-scene-copy"><span className="portal-eyebrow">ONE ISLAND. A SHARED FUTURE.</span>
            <h2>{isAdmin ? <>A better island,<br />together.</> : <>Local roots.<br />New possibilities.</>}</h2>
            <p>{isAdmin ? 'Support local businesses, review applications, and care for the community that makes this island special.' : 'Bring your hospitality to the world. Manage your business and welcome the next wave of island explorers.'}</p>
            <div className="portal-scene-footer"><span>{isAdmin ? 'Review · Manage · Support' : 'Hospitality · Dining · Experiences'}</span><span>DWEEP / 01</span></div>
          </div>
        </aside>
        <section className="portal-form-side"><div className="portal-water" aria-hidden="true" /><div className="account-card">{content}</div><p className="portal-form-footer">Connected to the island. Built for its people.</p></section>
      </div>
      <footer className="portal-footer"><span>Saint Martin’s Island, Bangladesh</span><span>{isAdmin ? 'Administration workspace' : 'Your island business workspace'}</span></footer>
    </div>
  </main>

  return <main className="account-page">
    <div className="account-shell"><header><a href={panelLink('client', '#home')}>← Back to the island</a><span>DWEEP ONE</span></header>
      <div className="account-card">{content}</div>
    </div>
  </main>
}
