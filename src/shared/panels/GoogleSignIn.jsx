import { useEffect, useRef, useState } from 'react'
import { request } from '../request'

let scriptPromise
function loadGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id)
  if (!scriptPromise) scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    const timer = window.setTimeout(() => { script.remove(); reject(new Error('Google sign-in did not load. Please retry.')) }, 15000)
    script.onload = () => {
      window.clearTimeout(timer)
      if (window.google?.accounts?.id) resolve(window.google.accounts.id)
      else reject(new Error('Google sign-in is unavailable in this browser.'))
    }
    script.onerror = () => { window.clearTimeout(timer); script.remove(); reject(new Error('Could not load Google sign-in. Check your connection or use email sign-in.')) }
    document.head.append(script)
  }).catch(error => { scriptPromise = null; throw error })
  return scriptPromise
}

export default function GoogleSignIn({ onLogin, link = false }) {
  const button = useRef(null)
  const callback = useRef(onLogin)
  callback.current = onLogin
  const [retry, setRetry] = useState(0)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true, submitting = false
    setStatus('loading'); setError('')
    const container = button.current
    container.replaceChildren()
    async function start() {
      try {
        const config = await request('auth?view=google')
        if (!active) return
        if (!config.clientId) { setStatus('unconfigured'); return }
        const google = await loadGoogle()
        if (!active) return
        const challenge = await request('auth', { action: 'google-challenge', link })
        if (!active) return
        google.initialize({ client_id: challenge.clientId, nonce: challenge.nonce, auto_select: false, ux_mode: 'popup', callback: async ({ credential }) => {
          if (!active || submitting) return
          submitting = true; setStatus('busy'); setError('')
          try {
            const result = await request('auth', { action: link ? 'google-link' : 'google', credential })
            if (active) { setStatus('success'); callback.current?.(result.user) }
          } catch (error) { if (active) { setError(error.message); setStatus('error') } }
          finally { submitting = false }
        } })
        google.renderButton(container, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', width: Math.min(360, container.clientWidth || 280) })
        setStatus('ready')
      } catch (error) { if (active) { setError(error.message); setStatus('error') } }
    }
    start()
    return () => { active = false; container.replaceChildren() }
  }, [retry, link])
  return <section className="google-signin" aria-label={link ? 'Connect your Google account' : 'Google sign-in'}>
    {link && <p>Connect Google to use it for future sign-ins. Choose the Google account with the same email as this client account.</p>}
    <div ref={button} className="google-signin-button" hidden={status !== 'ready'}/>
    {status === 'loading' && <p role="status">Loading Google sign-in…</p>}
    {status === 'busy' && <p role="status">Verifying your Google account…</p>}
    {status === 'success' && link && <p role="status">Google connected. You can now sign in with Google.</p>}
    {status === 'unconfigured' && <p>Google sign-in is not available yet. Email and password sign-in remains available.</p>}
    {error && <p role="alert">{error} <button type="button" onClick={() => setRetry(value => value + 1)}>Retry Google sign-in</button></p>}
  </section>
}
