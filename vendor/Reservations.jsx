import { useState, useRef } from 'react'
import { request } from '../client/src/request'
import { ActionForm, BookingList, Field } from '../client/src/panels/Workspace'

export function Reservations({ business, items, initial, save }) {
  const available = items.filter(item => item.available && item.kind !== 'menu')
  const [selected, select] = useState('')
  const [more, setMore] = useState([])
  const [after, setAfter] = useState(undefined)
  const token = useRef(crypto.randomUUID())
  const next = after === undefined ? initial.next : after
  const item = available.find(row => row._id === selected) || available[0]
  return <>
    {business.status === 'approved' && <section className="ws-card"><h2>Record a reservation</h2>
      {item ? <ActionForm label="Confirm reservation" reset submit={async values => {
        await save({ ...values, action: 'reserve', itemId: item._id, quantity: Number(values.quantity), requestId: token.current })
        token.current = crypto.randomUUID()
      }}>
        <Field label="Inventory item"><select value={item._id} onChange={e => select(e.target.value)}>
          {available.map(row => <option key={row._id} value={row._id}>{row.name}</option>)}</select></Field>
        <Field label="Guest name" name="guest" maxLength="100"/><Field label="Guest phone or email" name="contact" maxLength="150" />
        <Field label={item.kind === 'room' ? 'Check-in' : 'Reservation date'} name="date" type="date" />
        {item.kind === 'room' && <Field label="Check-out" name="end" type="date" />}
        {item.kind === 'seating' && <Field label="Time (Dhaka)"><select name="slot">{item.slots.map(slot => <option key={slot}>{slot}</option>)}</select></Field>}
        <Field label={item.kind === 'seating' ? 'Party size' : item.kind === 'room' ? 'Number of rooms' : 'Quantity'} type="number" name="quantity" min="1" defaultValue="1" />
      </ActionForm> : <p>Add available inventory to record reservations.</p>}
    </section>}
    <section className="ws-card"><h2>Reservation register</h2>
      <BookingList rows={[...initial.records, ...more]} cancel={['approved','suspended'].includes(business.status) ? bookingId => save({ action: 'cancel', bookingId }) : undefined} />
      {next && <ActionForm label="Load older reservations" submit={async () => {
        const result = await request('vendor?view=reservations&businessId=' + business._id + '&after=' + next)
        setMore(rows => [...rows, ...result.records]); setAfter(result.next)
      }} />}
    </section>
  </>
}
