import { useEffect, useRef, useState } from 'react'
import { request } from '../../shared/request'
import { listingPhotoUrls } from '../../shared/listing-photos'
import { Icon, Mark } from '../../shared/Brand'
import { ListingLocation } from './ListingLocation'
import './restaurant-reservations.css'

const today = () => new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10)

function ReservationForm({ restaurant, user, onBooked }) {
  const [checked, setChecked] = useState(null)
  const [tables, setTables] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const token = useRef(null)
  if (!restaurant.booking) return <p>Online table reservations are not enabled yet. Check back after this restaurant adds its availability.</p>
  if (!user) return <p><a href="#/account">Sign in to your client account</a> to reserve a table.</p>
  const { opens, closes, count } = restaurant.booking
  return <form className="restaurant-booking-form" onChange={() => { setChecked(null); setTables([]); setConfirmation(null); setError('') }} onSubmit={async event => {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    values.quantity = 1
    values.guests = Number(values.guests)
    setBusy(true); setError('')
    try {
      if (!checked) {
        const query = new URLSearchParams({ ...values, restaurantId: restaurant._id, view: 'availability' })
        // Guest contact details stay in the POST body, never in availability URLs.
        query.delete('guest'); query.delete('contact'); query.delete('guests')
        const result = await request('table-reservations?' + query)
        token.current = crypto.randomUUID()
        setTables([])
        setChecked({ ...values, remaining: result.remaining, availability: result.tables })
      } else {
        if (!tables.length) throw new Error('Select at least one table.')
        const { availability, remaining, ...details } = checked
        const result = await request('table-reservations', { ...details, tables, restaurantId: restaurant._id, action: 'reserve', requestId: token.current })
        setConfirmation(result.booking)
        setChecked(null)
        onBooked()
      }
    } catch (error) { setError(error.message) } finally { setBusy(false) }
  }}>
    <p><strong>{count} tables</strong> in this restaurant. Booking hours: <strong>{opens}–{closes}</strong> (Dhaka time). Choose your date and time to see available tables.</p>
    <fieldset disabled={busy || Boolean(confirmation)}>
      <label>Your name<input name="guest" required maxLength="100" defaultValue={user.name} autoComplete="name" /></label>
      <label>Phone or email<input name="contact" required maxLength="150" defaultValue={user.email} /></label>
      <label>Number of guests / seats needed<input name="guests" type="number" min="1" max="1000" defaultValue="1" required/></label>
      <label>Date<input name="date" type="date" min={today()} required /></label>
      <label>From (Dhaka)<input name="start" type="time" min={opens} max={closes} required /></label>
      <label>Until (Dhaka)<input name="end" type="time" min={opens} max={closes} required /></label>
    </fieldset>
    {checked && <div className="restaurant-table-picker"><h3>Choose your tables</h3><p>{checked.remaining} available of {count}. Unavailable tables are disabled. These labels identify tables, not their physical floor positions.</p>
      <div className="restaurant-table-grid" role="group" aria-label="Available restaurant tables">{checked.availability.map(table => <button key={table.label} type="button" className="restaurant-table" aria-pressed={tables.includes(table.label)} disabled={busy || !table.available} aria-label={`${table.label}, ${table.available ? 'available' : 'unavailable'}`} onClick={() => { setTables(current => current.includes(table.label) ? current.filter(label => label !== table.label) : [...current, table.label]); token.current = crypto.randomUUID() }}><Icon name="meal" size={24}/><strong>{table.label}</strong><small>{!table.available ? 'Unavailable' : tables.includes(table.label) ? 'Selected' : 'Available'}</small></button>)}</div>
      <p className="restaurant-booking-summary">{tables.length ? `Tables ${tables.join(', ')}` : 'Select tables'} at {restaurant.name} on {checked.date}, {checked.start}–{checked.end} (Dhaka).</p>
      <button type="button" disabled={busy} onClick={() => { setChecked(null); setTables([]) }}>Refresh availability</button>
    </div>}
    {!confirmation && <button disabled={busy || Boolean(checked && !tables.length)} type="submit">{busy ? 'Please wait…' : checked ? 'Request selected tables' : 'Check available tables'}</button>}
    {error && <p role="alert">{error}</p>}
    {confirmation && <div role="status"><p><strong>Request sent — awaiting restaurant confirmation.</strong> Tables {confirmation.tables?.join(', ')}, {confirmation.date}, {confirmation.start}–{confirmation.end} (Dhaka). Your restaurant has been notified. This request does not hold a table until the owner confirms.</p><small>Reference: {confirmation._id}</small><button type="button" onClick={() => setConfirmation(null)}>Make another reservation</button></div>}
  </form>
}

export default function RestaurantReservations({ restaurantId, historyOnly = false } = {}) {
  const [restaurants, setRestaurants] = useState([])
  const [user, setUser] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const [mine, setMine] = useState({ records: [], next: null })
  const [bookingError, setBookingError] = useState('')
  const [busy, setBusy] = useState(false)
  const refresh = () => setVersion(value => value + 1)
  useEffect(() => {
    let active = true
    setError('')
    Promise.all([historyOnly ? Promise.resolve({ restaurants: [] }) : request('table-reservations?view=restaurants'), request('auth')]).then(([data, auth]) => {
      if (active) { setRestaurants(data.restaurants); setUser(auth.user); setLoaded(true) }
    }).catch(error => { if (active) { setError(error.message); setLoaded(true) } })
    return () => { active = false }
  }, [version, historyOnly])
  useEffect(() => {
    if (!user) return
    let active = true
    const load = () => request('table-reservations?view=mine').then(data => { if (active) { setMine(data); setBookingError('') } })
      .catch(error => { if (active) setBookingError(error.message) })
    load()
    const timer = window.setInterval(load, 30000)
    return () => { active = false; window.clearInterval(timer) }
  }, [user, version])
  const restaurant = restaurantId ? restaurants.find(row => row._id === restaurantId) : null
  return <section className="stay-category restaurant-reservations" aria-label={restaurantId ? 'Restaurant details and reservations' : 'Restaurant reservations'}>
    {!historyOnly && <>
    {!restaurantId && <header><span className="stay-category-icon"><Icon name="restaurant" size={29}/></span><div><h2 id="restaurant-reservations-title">Restaurant reservations</h2><p>Choose a restaurant to see its details and reserve a table.</p></div></header>}
    {!loaded && <p role="status">Loading restaurants…</p>}
    {error && <p role="alert">{error} <button onClick={refresh}>Try again</button></p>}
    {loaded && !error && !restaurants.length && <p>Restaurants will appear here after their service posts are approved.</p>}
    {!restaurantId && <div className="restaurant-compact-grid">{restaurants.map(restaurant => <a className="restaurant-compact-card" href={`#/restaurant/${restaurant._id}`} key={restaurant._id}>
      <h3>{restaurant.name}</h3><p>{restaurant.location || 'Location not provided'}</p>
    </a>)}</div>}
    {restaurantId && loaded && !error && !restaurant && <p>This restaurant is no longer available. <a href="#/service/food">Return to Food & Drinks</a></p>}
    {restaurant && <div className="restaurant-detail-content">
      <header><p className="dash-kicker">RESTAURANT</p><h1>{restaurant.name}</h1><p>{restaurant.location || 'Location not provided'}</p></header>
      {listingPhotoUrls(restaurant).length > 0 && <div className="restaurant-detail-gallery">{listingPhotoUrls(restaurant).map((photo, index) => <img src={photo} key={photo} alt={`${restaurant.name} — photo ${index + 1}`} loading="lazy"/>)}</div>}
      <div className="restaurant-detail-columns"><section><h2>Restaurant information</h2><dl>{restaurant.booking && <><dt>Total tables</dt><dd>{restaurant.booking.count}</dd></>}<dt>Booking hours (Dhaka)</dt><dd>{restaurant.booking ? `${restaurant.booking.opens}–${restaurant.booking.closes}` : 'Hours not provided yet'}</dd><dt>Location</dt><dd>{restaurant.location || 'Location not provided'}</dd>{restaurant.contact && <><dt>Contact</dt><dd>{restaurant.contact}</dd></>}</dl><ListingLocation property={restaurant}/></section>
      <section><h2>Reserve your tables</h2><ReservationForm restaurant={restaurant} user={user} onBooked={refresh}/></section></div>
    </div>}
    </>}
    {historyOnly && error && <p role="alert">{error} <button onClick={refresh}>Retry</button></p>}
    {user && <div className="restaurant-my-bookings"><h3>Your table reservations</h3><p>Updates refresh every 30 seconds. <a href="#/account">View other service requests</a></p>{bookingError && <p role="alert">{bookingError}</p>}{!mine.records.length && <p>No table reservations yet.</p>}
      {mine.records.map(booking => <article key={booking._id}><h4>{booking.restaurantName}</h4><p>{booking.tables?.length ? 'Tables ' + booking.tables.join(', ') : booking.quantity + ' table(s)'} · {booking.date} · {booking.start}–{booking.end} (Dhaka)</p><strong>{booking.status === 'pending' ? 'Awaiting restaurant confirmation' : booking.status}</strong>{booking.reply && <p>Restaurant reply: {booking.reply}</p>}
        {['pending', 'confirmed'].includes(booking.status) && Date.parse(booking.date + 'T' + booking.start + ':00+06:00') > Date.now() && <button disabled={busy} onClick={async () => {
          if (!window.confirm('Cancel this table reservation?')) return
          setBusy(true)
          try { await request('table-reservations', { action: 'cancel', bookingId: booking._id }); refresh() } catch (error) { setBookingError(error.message) } finally { setBusy(false) }
        }}>Cancel reservation</button>}
      </article>)}
      {mine.next && <button disabled={busy} onClick={async () => {
        setBusy(true)
        try { const data = await request('table-reservations?view=mine&after=' + mine.next); setMine(previous => ({ records: [...previous.records, ...data.records], next: data.next })) } catch (error) { setBookingError(error.message) } finally { setBusy(false) }
      }}>Load older reservations</button>}
    </div>}
  </section>
}

export function RestaurantPage({ restaurantId }) {
  return <main className="restaurant-detail-page"><nav aria-label="Restaurant navigation"><Mark/><a href="#/service/food">Back to Food & Drinks</a></nav><RestaurantReservations key={restaurantId} restaurantId={restaurantId}/></main>
}
