import { useEffect, useRef, useState } from 'react'
import { request } from '../../shared/request'
import GoogleSignIn from '../../shared/panels/GoogleSignIn'
import { ServiceRequestInbox } from '../../shared/ServiceRequestInbox'
import RestaurantReservations from './RestaurantReservations'
import MyWasteReports from './MyWasteReports'

export default function ClientAccountLink() {
  const [user, setUser] = useState(null)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [view, setView] = useState('')
  const [googleAvailable, setGoogleAvailable] = useState(false)
  const menu = useRef(null)
  useEffect(() => {
    let active = true
    const refresh = () => request('auth').then(({ user }) => {
      if (active) setUser(user?.role === 'customer' ? user : null)
    }).catch(() => { if (active) setUser(null) })
    refresh()
    window.addEventListener('focus', refresh)
    return () => { active = false; window.removeEventListener('focus', refresh) }
  }, [])
  useEffect(() => {
    if (!open || !user) return
    let active = true
    request('auth?view=google').then(result => { if (active) setGoogleAvailable(Boolean(result.clientId)) })
      .catch(() => { if (active) setGoogleAvailable(false) })
    return () => { active = false }
  }, [open, user])
  useEffect(() => {
    const pending = sessionStorage.getItem('clientAccountView')
    if (pending) {
      sessionStorage.removeItem('clientAccountView')
      setView(['bookings', 'tables'].includes(pending) ? pending : '')
      setOpen(true)
    }
  }, [])
  useEffect(() => {
    if (!open) return
    const dismiss = event => { if (!menu.current?.contains(event.target)) setOpen(false) }
    const escape = event => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', escape) }
  }, [open])
  if (!user) return <a className="client-account-link" href="#/login" aria-label="Sign in to your client account">Sign in <span aria-hidden="true">↗</span></a>
  const signOut = async () => {
    setError('')
    try {
      await request('auth', { action: 'logout' })
      setUser(null)
      setOpen(false)
      window.dispatchEvent(new Event('dweep-auth-changed'))
    } catch (err) { setError(err.message) }
  }
  return <div className="client-account-menu" ref={menu}>
    <button className="client-account-link" type="button" aria-expanded={open} aria-controls="client-account-options" onClick={() => { setView(''); setOpen(value => !value) }}>Profile <span aria-hidden="true">⌄</span></button>
    {open && <div className="client-account-options" id="client-account-options">
      <p className="client-account-identity"><strong>{user.name}</strong><small>{user.email}</small></p>
      <div className="client-account-items" role="group" aria-label="Your account">
        <button type="button" aria-current={view === 'bookings' ? 'page' : undefined} onClick={() => setView('bookings')}>My bookings and replies</button>
        <button type="button" aria-current={view === 'tables' ? 'page' : undefined} onClick={() => setView('tables')}>Table reservations</button>
        <button type="button" aria-current={view === 'waste' ? 'page' : undefined} onClick={() => setView('waste')}>My Waste Reports</button>
        {googleAvailable && <button type="button" aria-current={view === 'google' ? 'page' : undefined} onClick={() => setView('google')}>Connect Google</button>}
      </div>
      {view && <div className="client-account-content">
        {view === 'bookings' && <ServiceRequestInbox/>}
        {view === 'tables' && <RestaurantReservations historyOnly/>}
        {view === 'waste' && <MyWasteReports key={user.id}/>}
        {view === 'google' && googleAvailable && <GoogleSignIn link/>}
      </div>}
      <button type="button" className="client-account-signout" onClick={signOut}>Sign out</button>
      {error && <p role="alert">{error}</p>}
    </div>}
  </div>
}
