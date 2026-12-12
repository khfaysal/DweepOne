import { useEffect, useState } from 'react'
import { request } from '../../shared/request'

export default function ClientAccountLink() {
  const [user, setUser] = useState(null)
  useEffect(() => {
    let active = true
    const refresh = () => request('auth').then(({ user }) => {
      if (active) setUser(user?.role === 'customer' ? user : null)
    }).catch(() => { if (active) setUser(null) })
    refresh()
    window.addEventListener('focus', refresh)
    return () => { active = false; window.removeEventListener('focus', refresh) }
  }, [])
  return <a className="client-account-link" href={user ? '#/account' : '#/login'}
    aria-label={user ? 'Open your client account and bookings' : 'Sign in to your client account'}>
    {user ? 'My account' : 'Sign in'} <span aria-hidden="true">↗</span>
  </a>
}
