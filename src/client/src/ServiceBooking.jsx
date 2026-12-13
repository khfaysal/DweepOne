import { useRef, useState } from 'react'
import { request } from '../../shared/request'
import { dhakaToday, requestTypes } from '../../shared/service-requests'
import '../../shared/service-bookings.css'

export function ServiceBooking({ property, type }) {
  const [auth, setAuth] = useState(null)
  const [loading, setLoading] = useState(false)
  const [kind, setKind] = useState(type === 'food' ? 'order' : type)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [booking, setBooking] = useState(null)
  const token = useRef(null)
  const form = useRef(null)
  async function loadAccount() {
    if (loading) return
    setLoading(true); setError('')
    try { setAuth(await request('auth')) } catch (error) { setError(error.message) } finally { setLoading(false) }
  }
  return <details className="service-booking" onToggle={event => { if (event.currentTarget.open && !auth) loadAccount() }}>
    <summary>Contact & book</summary>
    <p><strong>{property.name}</strong><br/>{property.contact || 'No public contact supplied. Send a booking request to contact this owner.'}</p>
    <p>Send your dates and requirements to the owner. Your request is pending until they confirm availability, price and arrangements.</p>
    {loading && <p role="status">Checking your account…</p>}
    {!auth && !loading && error && <button type="button" onClick={loadAccount}>Retry account check</button>}
    {auth && !auth.user && <p><a href="#/login">Sign in or create a client account</a> to send a request. Return to this service after signing in.</p>}
    {auth?.user && auth.user.role !== 'customer' && <p>Please sign in with a client account to book.</p>}
    {auth?.user?.role === 'customer' && <form ref={form} className="service-booking-form" onChange={() => { token.current = null; setError('') }} onSubmit={async event => {
      event.preventDefault()
      if (busy || booking) return
      const values = Object.fromEntries(new FormData(event.currentTarget))
      token.current ||= crypto.randomUUID()
      setBusy(true); setError('')
      try {
        const result = await request('service-requests', { ...values, kind, quantity: Number(values.quantity), guests: Number(values.guests), businessId: property._id, action: 'request', requestId: token.current })
        setBooking(result.booking)
      } catch (error) { setError(error.message) } finally { setBusy(false) }
    }}>
      <fieldset disabled={busy || Boolean(booking)}>
        {type === 'food' && <label>Request type<select value={kind} onChange={event => setKind(event.target.value)}><option value="order">Order this dish / food</option><option value="seats">Request restaurant seats</option></select></label>}
        <label>Your name<input name="guest" required maxLength="100" defaultValue={auth.user.name} autoComplete="name"/></label>
        <label>Phone or email<input name="contact" required maxLength="150" defaultValue={auth.user.email}/></label>
        <label>{kind === 'stay' ? 'Check-in date' : 'Date'}<input name="date" type="date" min={dhakaToday()} required/></label>
        <label>{kind === 'stay' ? 'Arrival time (Dhaka)' : 'Time (Dhaka)'}<input name="start" type="time" required/></label>
        {kind === 'stay' && <label>Check-out date<input name="endDate" type="date" min={dhakaToday()} required/></label>}
        {['seats', 'ride', 'sea'].includes(kind) && <label>Until (Dhaka, same day)<input name="end" type="time" required/></label>}
        <label>{requestTypes[kind].quantity}<input name="quantity" type="number" min="1" max="1000" defaultValue="1" required/></label>
        <label>Number of guests<input name="guests" type="number" min="1" max="1000" defaultValue="1" required/></label>
        {kind === 'ride' && <label>Pickup location<input name="pickup" required maxLength="200" placeholder="Where should the driver meet you?"/></label>}
        <label>Message to the owner<textarea name="message" rows="3" maxLength="1500" placeholder={kind === 'order' ? 'Dish choices, quantities and collection details' : 'Room preferences, requirements or questions'}/></label>
        <button type="submit">{busy ? 'Sending…' : 'Send booking request'}</button>
      </fieldset>
      {booking && <div role="status"><strong>Request sent — awaiting owner confirmation.</strong><p>Reference: {booking._id}</p><a href="#/account?view=bookings">View replies in My bookings</a><button type="button" onClick={() => { setBooking(null); token.current = null; form.current?.reset() }}>Send another request</button></div>}
    </form>}
    {error && <p role="alert">{error}</p>}
  </details>
}
