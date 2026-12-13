import { useEffect, useState } from 'react'
import { request } from './request'
import { requestTypes } from './service-requests'
import './service-bookings.css'

function RequestActions({ booking, vendor, save }) {
  const [reply, setReply] = useState('')
  const [checked, setChecked] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const future = Date.parse(`${booking.date}T${booking.start}:00+06:00`) > Date.now()
  async function act(action) {
    setBusy(true); setError('')
    try { await save({ action, bookingId: booking._id, revision: booking.revision, reply, availabilityChecked: checked }) }
    catch (error) { setError(error.message) } finally { setBusy(false) }
  }
  return <div className="service-request-actions">
    {!booking[vendor ? 'vendorReadAt' : 'customerReadAt'] && <button disabled={busy} onClick={() => act('read')}>Mark as read</button>}
    {vendor && booking.status === 'pending' && future && <label className="service-request-check"><input type="checkbox" checked={checked} onChange={event => setChecked(event.target.checked)}/>I have checked availability against all my reservations and can provide this service.</label>}
    {vendor && (booking.status === 'pending' || (booking.status === 'confirmed' && future)) && <label>Reply to visitor<textarea value={reply} onChange={event => setReply(event.target.value)} maxLength="1500" rows="3" placeholder="Confirm the price, availability and meeting details, or explain your decision."/></label>}
    {vendor && booking.status === 'pending' && <>
      <div className="service-request-buttons">{future && <button disabled={busy || !checked || !reply.trim()} onClick={() => act('confirm')}>Confirm request</button>}<button disabled={busy || !reply.trim()} onClick={() => act('decline')}>Decline request</button></div>
    </>}
    {(booking.status === 'pending' || (booking.status === 'confirmed' && future)) && <button disabled={busy || (vendor && !reply.trim())} onClick={() => { if (window.confirm('Cancel this booking request?')) act('cancel') }}>Cancel request</button>}
    {error && <p role="alert">{error}</p>}
  </div>
}

export function ServiceRequestInbox({ vendor = false, active = true, href = '#/account' }) {
  const [data, setData] = useState(null)
  const [older, setOlder] = useState([])
  const [after, setAfter] = useState(undefined)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)
  const path = 'service-requests?view=' + (vendor ? 'vendor' : 'mine')
  const refresh = () => { setOlder([]); setAfter(undefined); setVersion(value => value + 1) }
  useEffect(() => {
    let mounted = true, loading = false
    const load = async () => {
      if (loading) return
      loading = true
      try { const result = await request(path); if (mounted) { setData(result); setError('') } }
      catch (error) { if (mounted) setError(error.message) } finally { loading = false }
    }
    load()
    const timer = window.setInterval(load, 30000)
    return () => { mounted = false; window.clearInterval(timer) }
  }, [path, version])
  const save = async input => { await request(path, input); refresh() }
  const next = after === undefined ? data?.next : after
  const rows = [...(data?.records || []), ...older].filter((row, index, all) => all.findIndex(item => item._id === row._id) === index)
  return <section className="service-request-inbox" aria-label={vendor ? 'Visitor booking requests' : 'My bookings'}>
    {data?.unread > 0 && <p role="status"><strong>{data.unread} new booking update{data.unread === 1 ? '' : 's'}.</strong> {!active && <a href={href}>View requests</a>}</p>}
    {error && <p role="alert">Booking requests: {error} <button onClick={refresh}>Retry</button></p>}
    {active && <><h2>{vendor ? 'Visitor booking requests' : 'My bookings'}</h2><p>{vendor ? 'Review requests for all your service posts. Confirm only after checking your availability and agreeing the price. These requests do not automatically allocate inventory or named tables.' : 'Track owner replies for stays, food, rides and sea experiences. A pending request is not a confirmed booking.'} Updates refresh every 30 seconds.</p><button onClick={refresh}>Refresh bookings</button>
      {!data && !error && <p role="status">Loading requests…</p>}
      {data && !rows.length && <p>No booking requests yet.</p>}
      {rows.map(booking => <article className="service-request-card" key={booking._id}>
        <h3>{booking.listingName}</h3><p>{booking.businessName} · {requestTypes[booking.kind]?.title}</p>
        <p><strong>{booking.status === 'pending' ? 'Awaiting owner confirmation' : booking.status}</strong>{!booking[vendor ? 'vendorReadAt' : 'customerReadAt'] && ' · New update'}</p>
        <p>{booking.date} at {booking.start}{booking.end ? `–${booking.end}` : ''} (Dhaka){booking.endDate ? ` · Check-out ${booking.endDate}` : ''}</p>
        <p>{requestTypes[booking.kind]?.quantity}: {booking.quantity} · Guests: {booking.guests}</p>
        <p>{vendor ? `${booking.guest} · ${booking.contact}` : `Owner contact: ${booking.businessContact || 'Use the owner’s reply below.'}`}</p>
        {booking.pickup && <p>Pickup: {booking.pickup}</p>}
        {booking.message && <p className="service-request-message"><strong>Visitor message:</strong> {booking.message}</p>}
        {booking.reply && <p className="service-request-message"><strong>Owner reply:</strong> {booking.reply}</p>}
        <small>Reference: {booking._id}</small>
        <RequestActions key={`${booking._id}-${booking.revision}`} booking={booking} vendor={vendor} save={save}/>
      </article>)}
      {next && <button disabled={busy} onClick={async () => {
        setBusy(true)
        try { const result = await request(path + '&after=' + next); setOlder(rows => [...rows, ...result.records]); setAfter(result.next) } catch (error) { setError(error.message) } finally { setBusy(false) }
      }}>Load older requests</button>}
    </>}
  </section>
}
