import { LOCATION_CATEGORIES } from '../locationCategories.js'
import { Field } from './Workspace'

const allowedByBusiness = { hotel: ['hotels', 'resorts', 'lodging'], restaurant: ['restaurants'],
  other: ['attractions', 'ferries', 'scuba', 'rentals'] }

export function placePayload(values, record = null) {
  const address = { ...(record?.address || {}) }
  for (const [key, value] of [['addr:street', values.street], ['addr:place', values.place],
    ['addr:city', values.city], ['addr:postcode', values.postcode]]) {
    if (value?.trim()) address[key] = value.trim()
    else delete address[key]
  }
  return {
    name: values.name, nameEn: values.nameEn || null, nameBn: values.nameBn || null,
    category: values.category, description: values.description,
    geometry: { type: 'Point', coordinates: [Number(values.longitude), Number(values.latitude)] },
    positionNote: values.positionNote,
    source: { label: values.sourceLabel, url: values.sourceUrl, observedAt: values.sourceDate },
    website: values.website || null, phone: values.phone || null,
    openingHours: values.openingHours || null, modelId: values.modelId || null,
    businessId: values.businessId || null,
    address: Object.keys(address).length ? address : null,
  }
}

export function PlaceInputs({ record, business, admin = false }) {
  const categories = LOCATION_CATEGORIES.filter(item => !business || allowedByBusiness[business.category]?.includes(item.id))
  const point = record?.geometry?.coordinates || []
  return <>
    <Field label="Place name" name="name" defaultValue={record?.name} maxLength="120" />
    <Field label="English name (if recorded)" name="nameEn" required={false} defaultValue={record?.nameEn} maxLength="120" />
    <Field label="Bengali name (if recorded)" name="nameBn" required={false} defaultValue={record?.nameBn} maxLength="120" />
    <Field label="Map category"><select name="category" required defaultValue={record?.category || ''}>
      <option value="" disabled>Choose category</option>
      {categories.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
    </select></Field>
    <Field label="Description"><textarea name="description" rows="3" maxLength="1500" required defaultValue={record?.description || ''} /></Field>
    <Field label="Longitude" name="longitude" type="number" step="any" min="92.30" max="92.35" defaultValue={point[0]} />
    <Field label="Latitude" name="latitude" type="number" step="any" min="20.56" max="20.65" defaultValue={point[1]} />
    <Field label="Position accuracy note" name="positionNote" maxLength="300" defaultValue={record?.positionNote || ''} />
    <Field label="Source name" name="sourceLabel" maxLength="120" defaultValue={record?.source?.label || ''} />
    <Field label="Source URL" name="sourceUrl" type="url" maxLength="1000" defaultValue={record?.source?.url || ''} />
    <Field label="Source date" name="sourceDate" type="date" defaultValue={record?.source?.observedAt || ''} />
    <Field label="Website (if recorded)" name="website" type="url" required={false} defaultValue={record?.website || ''} />
    <Field label="Phone (if recorded)" name="phone" required={false} maxLength="80" defaultValue={record?.phone || ''} />
    <Field label="Opening hours (if recorded)" name="openingHours" required={false} maxLength="250" defaultValue={record?.openingHours || ''} />
    <Field label="Street (if recorded)" name="street" required={false} maxLength="150" defaultValue={record?.address?.['addr:street'] || ''} />
    <Field label="Place or neighborhood" name="place" required={false} maxLength="150" defaultValue={record?.address?.['addr:place'] || ''} />
    <Field label="City (if recorded)" name="city" required={false} maxLength="150" defaultValue={record?.address?.['addr:city'] || ''} />
    <Field label="Postcode (if recorded)" name="postcode" required={false} maxLength="150" defaultValue={record?.address?.['addr:postcode'] || ''} />
    {admin && <><Field label="Approved business ID (new record only)" name="businessId" required={false} defaultValue={record?.businessId || ''} />
      <Field label="Approved model reference (optional)" name="modelId" required={false} defaultValue={record?.modelId || ''} /></>}
  </>
}
