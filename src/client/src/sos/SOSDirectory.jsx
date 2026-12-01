import { useEffect, useState } from 'react'
import { Mark } from '../../../shared/Brand'
import { cacheSOSAppShell, loadSOS } from './sosData.js'
import '../explorer/explorer.css'

export default function SOSDirectory() {
  const [result, setResult] = useState({ status: 'loading' })
  useEffect(() => {
    let active = true
    void cacheSOSAppShell()
    loadSOS({ baseUrl: import.meta.env.BASE_URL }).then(data => { if (active) setResult({ status: 'ready', ...data }) })
      .catch(error => { if (active) setResult({ status: 'error', message: error.message }) })
    return () => { active = false }
  }, [])
  return <main className="island-explorer island-sos-directory">
    <header className="island-explorer-header"><Mark /><div><span>ISLAND ESSENTIALS</span><h1>Island SOS directory</h1></div><a href="#/island-explorer" className="island-explorer-back">Back to map</a></header>
    <p>This directory provides contact information, not automatic emergency dispatch. Calling a number does not share your map position.</p>
    {result.status === 'loading' && <p role="status">Loading verified emergency information…</p>}
    {result.status === 'error' && <p role="alert">{result.message}</p>}
    {result.status === 'ready' && <>
      <section aria-labelledby="sos-contacts"><h2 id="sos-contacts">Emergency contacts</h2>
        <p>Source checked {result.verifiedAt || 'date unavailable'} · cached on this device {result.contactCachedAt || 'not cached'}{result.contactsOffline ? ' · showing previously cached contacts' : ''}.</p>
        {result.contacts.length ? <ul>{result.contacts.map(item => <li key={item.id}><h3>{item.name}</h3><a href={`tel:${item.phone}`}>Call {item.phone}</a><p>{item.details}</p><a href={item.source.url} target="_blank" rel="noreferrer">{item.source.label}</a></li>)}</ul> : <p>No verified contact list is available on this device.</p>}
      </section>
      <section aria-labelledby="sos-facilities"><h2 id="sos-facilities">Reviewed island facilities</h2>
        <p>Last synchronized {result.facilityCachedAt || 'never'}{result.facilitiesOffline ? ' · offline or service unavailable; details may be outdated' : ''}.</p>
        {result.facilities.length ? <ul>{result.facilities.map(item => <li key={item.id}><h3>{item.name}</h3><p>{item.description}</p><p>{item.positionNote} · reviewed {item.verification.reviewedAt}</p><a href={item.detailsUrl}>View source or approved listing</a></li>)}</ul> : <p>No individually verified island emergency facility has been published. The older OSM facility points are unverified and are not shown as emergency guidance.</p>}
      </section>
    </>}
  </main>
}
