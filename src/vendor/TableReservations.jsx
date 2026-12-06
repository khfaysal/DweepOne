import { tableLabels } from '../shared/restaurant-tables'
import { useEffect, useState } from 'react'
import { request } from '../shared/request'
import { ActionForm, Field, Status } from '../shared/panels/Workspace'

export function TableReservations({ active, link }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const [older, setOlder] = useState([])
  const [after, setAfter] = useState(undefined)
  const refresh = () => { setOlder([]); setAfter(undefined); setVersion(value => value + 1) }
  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const result = await request('table-reservations?view=vendor')
        if (mounted) { setData(result); setError('') }
      } catch (error) { if (mounted) setError(error.message) }
    }
    load()
    const timer = window.setInterval(load, 30000)
    return () => { mounted = false; window.clearInterval(timer) }
  }, [version])
  const save = async input => { await request('table-reservations?view=vendor', input); refresh() }
  const next = after === undefined ? data?.next : after
  return <>
    {active && !data && !error && <p role="status">Loading table reservations…</p>}
    {data?.unread > 0 && <div className="ws-notice" role="status"><strong>{data.unread} new restaurant reservation update{data.unread === 1 ? '' : 's'}.</strong> <a href={link('reservations')}>View table reservations</a></div>}
    {error && <div className="ws-notice" role="alert">Table reservation notifications: {error} <button onClick={refresh}>Retry</button></div>}
    {active && data && <>
      {data.restaurant && <section className="ws-card"><h2>Restaurant table availability</h2><p>Set the number of reservable tables for {data.restaurant.name}. All your dish posts share this table pool. Times use Dhaka time; reservations must finish before closing.</p>
        <p>Table labels: {data.config ? tableLabels(data.config.count).join(', ') : 'Labels such as A1, A2, B1 and B2 will be assigned when you save.'}</p>
        <ActionForm key={JSON.stringify([data.config?.count, data.config?.opens, data.config?.closes])} label="Save table availability" submit={async values => {
          await save({ action: 'settings', count: Number(values.count), opens: values.opens, closes: values.closes })
          return 'Table availability saved.'
        }}>
          <Field label="Number of tables" type="number" name="count" min="1" max="1000" defaultValue={data.config?.count || ''}/>
          <Field label="Bookings open (Dhaka)" type="time" name="opens" defaultValue={data.config?.opens || ''}/>
          <Field label="Bookings close (Dhaka)" type="time" name="closes" defaultValue={data.config?.closes || ''}/>
        </ActionForm>
      </section>}
      <section className="ws-card"><h2>Client table reservations</h2><p>Review pending requests, confirm available tables or decline with a reply. Confirmed bookings and cancellations also appear here. Notifications refresh every 30 seconds.</p>
        {!data.records.length && !older.length && <p>No client table reservations yet.</p>}
        <div className="ws-list">{[...data.records, ...older].filter((row, index, rows) => rows.findIndex(item => item._id === row._id) === index).map(booking => <article key={booking._id}>
          <div><h3>{booking.guest} · {booking.tables?.length ? 'Tables ' + booking.tables.join(', ') : booking.quantity + ' table(s)'}</h3><p>{booking.restaurantName} · {booking.date} · {booking.start}–{booking.end} (Dhaka)</p><p>{booking.contact} · {booking.guests || booking.quantity} guest(s)</p>{booking.reply && <p>Reply: {booking.reply}</p>}<Status value={booking.status}/>{!booking.vendorReadAt && <strong> · New update</strong>}
            <p>Reference: {booking._id}</p>
            {!booking.vendorReadAt && <ActionForm label="Mark as read" submit={() => save({ action: 'read', bookingId: booking._id })}/>}
            {booking.status === 'pending' && <ActionForm label="Send decision" submit={values => save({ action: values.decision, reply: values.reply, bookingId: booking._id })}><Field label="Decision"><select name="decision"><option value="confirm">Confirm selected tables</option><option value="decline">Decline request</option></select></Field><Field label="Reply to guest" name="reply" maxLength="1500"/></ActionForm>}
            {['pending', 'confirmed'].includes(booking.status) && Date.parse(booking.date + 'T' + booking.start + ':00+06:00') > Date.now() && <ActionForm label="Cancel reservation" submit={async () => {
              if (!window.confirm('Cancel this client’s table reservation?')) return 'No changes made.'
              await save({ action: 'cancel', bookingId: booking._id })
              return 'Reservation cancelled.'
            }}/>}
          </div>
        </article>)}</div>
        {next && <ActionForm label="Load older table reservations" submit={async () => {
          const result = await request('table-reservations?view=vendor&after=' + next)
          setOlder(rows => [...rows, ...result.records]); setAfter(result.next)
        }}/>}
      </section>
    </>}
  </>
}
