import { request } from '../shared/request'
import { ActionForm, Notice, Status, useData } from '../shared/panels/Workspace'
import { PlaceInputs, placePayload } from '../shared/panels/PlaceForm'

export function VendorPlaces({ business, version, refresh }) {
  const result = useData(business && 'vendor-places', version)
  if (!business) return <section className="ws-card"><h2>Map location</h2><p>Register a business before submitting its map location.</p></section>
  if (business.status !== 'approved') return <section className="ws-card"><h2>Map location</h2><p>Business approval is required before submitting a map location.</p></section>
  if (!result.data) return <section className="ws-card"><Notice error={result.error} retry={refresh} /></section>
  const record = result.data.records?.find(item => item.businessId === business._id)
  const canSubmit = !record || ['pending', 'changes_requested'].includes(record.status)
  return <section className="ws-card">
    <h2>Business map location</h2>
    <p>Give a source and accurate point. A geography reviewer must verify the place before it appears in the approved directory.</p>
    {record && <><p><b>{record.name}</b> · <Status value={record.status} /></p>
      {record.reviewNote && <p>Reviewer note · {record.reviewNote}</p>}</>}
    {canSubmit && <ActionForm label={record ? 'Resubmit location' : 'Submit location'} submit={async values => {
      await request('vendor-places', { ...placePayload(values, record), businessId: business._id,
        action: record ? 'resubmit' : 'submit', id: record?._id, revision: record?.revision })
      refresh()
      return 'Location sent for review.'
    }}><PlaceInputs record={record} business={business} /></ActionForm>}
    {record && !canSubmit && <p>Contact a geography reviewer to change this published or closed location.</p>}
  </section>
}
