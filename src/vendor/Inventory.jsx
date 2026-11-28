import { selectedPhotos, uploadPhotos } from './service-photos'
import { BusinessVisual, ActionDialog, DeleteAction } from '../shared/panels/WorkspaceVisuals'
import { useState, useRef } from 'react'
import { ActionForm, Field, money, Notice, Status, useData } from '../shared/panels/Workspace'

const kindNames = { room: 'Room type', menu: 'Menu item', seating: 'Seating', service: 'Service' }
const mealLabels = { breakfast: 'Breakfast', lunch: 'Lunch', evening: 'Evening', dinner: 'Dinner / night' }
const kinds = { hotel: ['room'], restaurant: ['menu', 'seating'], other: ['service'] }

export function PhotoForm({ save, itemId }) {
  return <details><summary>Add your service photos</summary>
    <p>Upload your own pictures. Up to 10 photos per listing; the first photo is the cover.</p>
    <ActionForm label="Upload photos" reset submit={async (_, form) => {
      await uploadPhotos(selectedPhotos(form), save, itemId)
      return 'Photos uploaded.'
    }}><Field label="Service photos (up to 3 MiB each)" type="file" name="photos" multiple accept="image/png,image/jpeg,image/webp" /></ActionForm>
  </details>
}
function ItemForm({ business, item, save }) {
  const created = useRef(null)
  const options = kinds[business.category]
  const [kind, setKind] = useState(item?.kind || options[0])
  return <ActionForm label={item ? 'Save item' : 'Add item'} reset={!item} submit={async (values, form) => {
    const files = !item ? selectedPhotos(form) : []
    const result = created.current || await save({
    mealPeriods: kind === 'menu' ? new FormData(form).getAll('mealPeriods') : undefined,
    weekendPrice: kind === 'room' && values.weekendPrice !== '' ? Number(values.weekendPrice) : null,
    action: 'item', itemId: item?._id, name: values.name, kind, price: Number(values.price), capacity: Number(values.capacity),
    available: values.available === 'yes', slots: values.slots?.split(',').map(value => value.trim()),
  })
    if (!item) {
      created.current = result
      await uploadPhotos(files, save, result.itemId)
      created.current = null
    }
  }}>
    {!item && <Field label="Service photos (1–10, up to 3 MiB each)" type="file" name="photos" multiple accept="image/png,image/jpeg,image/webp"/>}
    <Field label="Type"><select value={kind} disabled={Boolean(item)} onChange={e => setKind(e.target.value)}>
      {options.map(key => <option key={key} value={key}>{kindNames[key]}</option>)}</select></Field>
    <Field label="Item name" name="name" defaultValue={item?.name} maxLength="120" />
    <Field label={kind === 'room' ? 'Weekday nightly price · Sun–Wed (BDT)' : 'Unit price (BDT)'} name="price" type="number" min="0" max="1000000" step=".01" defaultValue={item?.price} />
    {kind === 'room' && <Field label="Weekend nightly price · Thu–Sat (BDT)" name="weekendPrice" type="number" min="0" max="1000000" step=".01" required={false} placeholder="Leave blank to use weekday price" defaultValue={item?.weekendPrice ?? ''} />}
    {kind === 'menu' && <fieldset className="ws-meal-periods ws-wide"><legend>Available during (choose at least one)</legend>{Object.entries(mealLabels).map(([value, label]) => <label key={value}><input type="checkbox" name="mealPeriods" value={value} defaultChecked={(item?.mealPeriods ?? Object.keys(mealLabels)).includes(value)} />{label}</label>)}</fieldset>}
    {kind !== 'menu' && <Field label={kind === 'seating' ? 'Seats per time slot' : kind === 'room' ? 'Rooms per night' : 'Units per day'} name="capacity" type="number" min="1" max="10000" defaultValue={item?.capacity || 1} />}
    {kind === 'seating' && <Field label="Daily times (HH:MM, comma separated)" name="slots" placeholder="12:00, 18:30" defaultValue={item?.slots?.join(', ')} />}
    <Availability available={item?.available ?? true} />
  </ActionForm>
}
function Availability({ available }) {
  return <Field label="Availability"><select name="available" defaultValue={available ? 'yes' : 'no'}>
    <option value="yes">Available</option><option value="no">Unavailable</option></select></Field>
}
function DateRules({ item, save }) {
  return <details><summary>Date-specific pricing and availability</summary>
    {(item.dates || []).map(day => <div className="ws-group" key={day.date}>
      <p>{day.date} · {money(day.price)} · {day.capacity} units · {day.available ? 'Available' : 'Closed'}</p>
      <ActionForm label="Restore default for this date" submit={() => save({ action: 'date', itemId: item._id, date: day.date, reset: true })} />
    </div>)}
    <ActionForm label="Save date override" submit={values => save({ ...values, action: 'date', itemId: item._id,
      price: Number(values.price), capacity: Number(values.capacity), available: values.available === 'yes' })}>
      <Field label="Service date" name="date" type="date" /><Field label="Unit price (BDT)" type="number" name="price" min="0" step=".01" defaultValue={item.price} />
      <Field label="Capacity" type="number" name="capacity" min="0" max="10000" defaultValue={item.capacity} /><Availability available={true} />
    </ActionForm>
  </details>
}
function AvailabilityLookup({ item, business, version }) {
  const [date, setDate] = useState('')
  const [retry, setRetry] = useState(0)
  const result = useData(date && 'vendor?' + new URLSearchParams({ view: 'availability', date, itemId: item._id, businessId: business._id }), version + '-' + retry)
  return <details><summary>Check remaining capacity</summary>
    <Field label="Check date"><input type="date" value={date} onChange={e => setDate(e.target.value)} /></Field>
    {date && (result.data ? <div><p>Unit price · {money(result.data.price)}</p>{result.data.slots.map(row =>
      <p key={row.slot}>{row.slot && row.slot + ' · '}{row.remaining} available · {row.reserved} reserved</p>)}</div> :
      <Notice error={result.error} retry={() => setRetry(n => n + 1)}/>)}
  </details>
}
export function Inventory({ business, items, save, version }) {
  return <>
    {business.status === 'approved' && <section className="ws-card"><h2>{business.category === 'hotel' ? 'Add a room type' : business.category === 'restaurant' ? 'Add menu items or seating' : 'Add a service'}</h2><p>{business.category === 'hotel' ? 'Set room quantities and nightly rates. Weekends are Thursday, Friday, and Saturday. Date overrides take priority. Saved bookings keep their original totals.' : 'Your business is approved. You can update items, prices, and availability whenever needed.'}</p><ItemForm business={business} save={save} /></section>}
    <section className="ws-card"><h2>{business.name} inventory</h2><p>{items.filter(item => item.kind === kinds[business.category][0]).length} {business.category === 'restaurant' ? 'menu items' : business.category === 'hotel' ? 'room types' : 'services'}</p>
      {!items.length && <p className="ws-empty">Add your first {kindNames[kinds[business.category][0]].toLowerCase()} above.</p>}
      {items.map(item => <article className="ws-group ws-inventory-card" key={item._id}>
        <BusinessVisual business={{ ...business, name: item.name, photo: item.photo, photos: item.photos }} compact/>
        <div className="ws-inventory-content">
        <div className="ws-section-title"><div><h3>{item.name}</h3><p>{kindNames[item.kind]} · {money(item.price)}{item.capacity > 0 && ' · Capacity ' + item.capacity}</p></div>
          <Status value={item.available ? 'available' : 'unavailable'} /></div>
        {item.kind === 'menu' && <p>Served at: {(item.mealPeriods ?? Object.keys(mealLabels)).map(period => mealLabels[period]).join(', ')}</p>}
        {item.kind === 'room' && <p>Sun–Wed: {money(item.price)} / night · Thu–Sat: {money(item.weekendPrice ?? item.price)} / night</p>}
        <div className="ws-card-actions"><ActionDialog label="Edit" title={`Edit ${item.name}`}>{close => <ItemForm key={version} business={business} item={item} save={async values => { await save(values); close() }}/>}</ActionDialog>
        <DeleteAction name={item.name} onDelete={() => save({ action: 'deleteItem', itemId: item._id })}/></div>
        {item.kind !== 'menu' && <><AvailabilityLookup item={item} business={business} version={version}/><DateRules item={item} save={save} /></>}
        <PhotoForm photo={item.photo} itemId={item._id} save={save} />
        </div>
      </article>)}
    </section>
  </>
}
