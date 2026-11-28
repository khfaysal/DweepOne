import { panelLink } from '../links'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Icon, Mark } from '../Brand'
import { request } from '../request'
import './workspace.css'

const listen = notify => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
export function usePanelLocation() {
  const hash = useSyncExternalStore(listen, () => window.location.hash)
  const [base, search] = hash.split('?')
  const params = new URLSearchParams(search ?? window.location.search)
  function link(view, business = params.get('business')) {
    const next = new URLSearchParams({ view })
    if (business) next.set('business', business)
    return (base || '#') + '?' + next.toString()
  }
  return { view: params.get('view') || 'overview', businessId: params.get('business'), link }
}

export function useData(path, version) {
  const [result, setResult] = useState({})
  useEffect(() => {
    if (!path) return
    let active = true
    request(path).then(data => { if (active) setResult({ path, version, data }) })
      .catch(error => { if (active) setResult({ path, version, error: error.message }) })
    return () => { active = false }
  }, [path, version])
  return result.path === path ? result : {}
}

export function Workspace({ role, user, logout, signingOut, nav, active, profileHref, profilePhoto, children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const vendor = role === 'Vendor'
  const NavigationContainer = vendor ? 'header' : 'aside'
  return <div className={'ws ' + (role === 'Vendor' ? 'ws-vendor' : 'ws-admin')}>
    <NavigationContainer className={vendor ? 'ws-vendor-bar' : 'ws-side'}><Mark />{!vendor && <p className="ws-role">{role} workspace</p>}
      <button type="button" className="ws-menu-toggle" aria-expanded={menuOpen} aria-controls="workspace-nav" onClick={() => setMenuOpen(open => !open)}>Menu</button>
      <nav id="workspace-nav" className={menuOpen ? 'ws-nav-open' : ''} aria-label={role + ' navigation'}>{nav.map(([key, label, icon, href]) =>
        <a key={key} href={href} onClick={() => setMenuOpen(false)} aria-current={active === key ? 'page' : undefined}><Icon name={icon} size={20}/>{label}</a>)}</nav>
      <div className="ws-profile">
        {profileHref ? <a className="ws-profile-link" href={profileHref} aria-label={`Open ${user.name}'s business profile`} aria-current={active === 'profile' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
          {profilePhoto?.url ? <img className="ws-profile-avatar" src={profilePhoto.url} alt=""/> : <svg className="ws-profile-avatar" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="24" fill="#d9e8e4"/><circle cx="24" cy="18" r="8" fill="#486d60"/><path d="M9 44v-5a15 15 0 0 1 30 0v5" fill="#486d60"/></svg>}
          <span>{user.name}</span>
        </a> : <><b>{user.name}</b><small>{user.email}</small></>}
        <button onClick={logout} disabled={signingOut}>Sign out</button>
      </div>
    </NavigationContainer>
    <main className="ws-main">{!vendor && <header className="ws-top"><span>Saint Martin’s Island</span><a href={panelLink('client', '#home')}>Visit customer site</a></header>}{children}</main>
  </div>
}
export function Heading({ title, children, action, hero = false }) {
  return <header className={'ws-heading' + (hero ? ' ws-hero' : '')}><div><span className="ws-kicker">DWEEP ONE / WORKSPACE</span><h1>{title}</h1>{children && <p>{children}</p>}</div>{action}<div className="ws-heading-art" aria-hidden="true"><Icon name="island" size={88}/><span/><span/></div></header>
}
export function Status({ value }) {
  return <span className={'ws-status ws-' + value}>{value.replaceAll('_', ' ')}</span>
}
export function Notice({ error, retry }) {
  return error ? <div className="ws-notice" role="alert">{error} {retry && <button onClick={retry}>Retry</button>}</div> :
    <p role="status">Loading…</p>
}
export function Stats({ rows }) {
  return <dl className="ws-stats">{rows.map(([label, count], index) => <div key={label}><dt><span className="ws-stat-icon"><Icon name={['shop', 'check', 'notice', 'meal'][index % 4]} size={21}/></span>{label}</dt><dd>{count}</dd></div>)}</dl>
}
export function ActionForm({ submit, label, children, reset = false }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  async function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await submit(Object.fromEntries(new FormData(form)), form)
      if (reset) form.reset()
      setMessage(result || 'Saved.')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <form className="ws-form" onSubmit={save}><fieldset disabled={busy}>{children}
    <div className="ws-actions"><button className="ws-primary" type="submit">{busy ? 'Saving…' : label}</button>
    {message && <span role="status">{message}</span>}</div></fieldset>
    {error && <p role="alert">{error}</p>}</form>
}
export function Field({ label, children, ...props }) {
  return <label className="ws-field"><span>{label}</span>{children || <input required {...props} />}</label>
}
export const money = value => new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 2 }).format(value)
export const dayLabel = value => value ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Dhaka' }).format(new Date(value)) : '—'

export function BookingList({ rows, cancel }) {
  return rows.length ? <div className="ws-list">{rows.map(row => <article key={row._id}>
    <div><h3>{row.guest}</h3><p>{row.businessName} · {row.itemName} · {money(row.total)}</p>
      <p>{dayLabel(row.date)}{row.end && ' – ' + dayLabel(row.end)}{row.slot && ' · ' + row.slot} · Qty {row.quantity} · {row.contact}</p></div>
    <div><Status value={row.status}/>{cancel && row.status === 'confirmed' && <details><summary>Cancel reservation</summary>
      <ActionForm submit={() => cancel(row._id)} label="Confirm cancellation" /></details>}</div>
  </article>)}</div> : <p className="ws-empty">No reservations found.</p>
}
