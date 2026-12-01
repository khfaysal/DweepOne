import { StrictMode, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { VendorPanel } from './VendorPanel'
import '../shared/staff.css'

function subscribe(listener) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

function App() {
  const register = useSyncExternalStore(subscribe, () => import.meta.env.SAME_ORIGIN_PANELS
    ? location.pathname.replace(/\/$/, '') === '/vendor/register'
    : location.hash.split('?')[0] === '#/vendor/register')
  const route = register ? 'vendor/register' : 'vendor/dashboard'
  return <VendorPanel key={route} route={route} />
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
