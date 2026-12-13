import { useEffect, useRef, useState } from 'react'
import { currentLocationLink, parseGoogleMapsLink } from '../../shared/waste-location.js'
import { request } from '../../shared/request.js'

const maxPhotoBytes = 3 * 1024 * 1024
const photoTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])

function photoData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string' && reader.result.includes(',')
      ? resolve(reader.result.split(',')[1]) : reject(new Error('Could not read a selected photo.'))
    reader.onerror = () => reject(new Error('Could not read a selected photo.'))
    reader.readAsDataURL(file)
  })
}

export function WasteReportForm() {
  const [account, setAccount] = useState({ status: 'loading', user: null })
  const [gps, setGps] = useState(null)
  const [gpsStatus, setGpsStatus] = useState('Location not captured.')
  const [linkText, setLinkText] = useState('')
  const [category, setCategory] = useState('plastic')
  const [description, setDescription] = useState('')
  const [photos, setPhotos] = useState([])
  const [pendingReport, setPendingReport] = useState(null)
  const fileInput = useRef(null)
  const [consent, setConsent] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const link = linkText.trim() ? parseGoogleMapsLink(linkText) : null
  const preview = gps ? currentLocationLink(gps.latitude, gps.longitude) : link?.url

  useEffect(() => {
    let active = true
    let requestVersion = 0
    const load = () => {
      const version = ++requestVersion
      return request('auth').then(({ user }) => {
        if (active && version === requestVersion) {
          const customer = user?.role === 'customer' ? user : null
          setAccount({ status: customer ? 'ready' : 'signed-out', user: customer })
          if (!customer) { setPendingReport(null); setPhotos([]) }
        }
      }).catch(() => { if (active && version === requestVersion) setAccount({ status: 'error', user: null }) })
    }
    load()
    window.addEventListener('focus', load)
    window.addEventListener('dweep-auth-changed', load)
    return () => { active = false; window.removeEventListener('focus', load); window.removeEventListener('dweep-auth-changed', load) }
  }, [])

  function capture() {
    if (!navigator.geolocation) { setGpsStatus('This browser does not support location capture. Paste a Google Maps link.'); return }
    setGps(null); setGpsStatus('Requesting precise location...')
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude, accuracy } = position.coords
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(accuracy)) {
        setGpsStatus('Location was incomplete. Retry or paste a Google Maps link.'); return
      }
      setGps({ latitude, longitude, accuracy })
      setGpsStatus(`Location captured (reported accuracy +/-${Math.round(accuracy)} m).`)
    }, error => setGpsStatus(error.code === 1
      ? 'Location permission denied. Allow access and retry, or paste a Google Maps link.'
      : 'GPS location unavailable or timed out. Retry or paste a Google Maps link.'),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 })
  }

  async function submit(event) {
    event.preventDefault()
    if (account.status !== 'ready') { setNotice('Sign in to report waste.'); return }
    if (!pendingReport && !gps && !link) { setNotice('Capture a location or enter a valid Google Maps link.'); return }
    setBusy(true); setNotice('Submitting...')
    let report = pendingReport
    let uploaded = report?.uploaded || 0
    try {
      if (!report) {
        const result = await request('waste-reports', { category, description, currentLocation: gps,
          googleMapsUrl: link?.url, publicMapConsent: consent })
        report = { id: result.id, reportedAt: result.reportedAt, uploaded: 0 }
        setPendingReport(report)
      }
      for (; uploaded < photos.length; uploaded++) {
        setNotice(`Uploading photo ${uploaded + 1} of ${photos.length}...`)
        await request('waste-reports', { action: 'photo', reportId: report.id, data: await photoData(photos[uploaded]) })
        setPendingReport({ ...report, uploaded: uploaded + 1 })
      }
      setNotice(`Waste report submitted at ${new Date(report.reportedAt).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })} (Bangladesh time). Reference: ${report.id}${photos.length ? ` - ${photos.length} photo(s) attached.` : ''}`)
      setPendingReport(null); setDescription(''); setPhotos([])
      if (fileInput.current) fileInput.current.value = ''
      setGps(null); setGpsStatus('Location not captured.'); setLinkText(''); setConsent(false)
    } catch (error) {
      setNotice(report ? `Report ${report.id} was saved. ${uploaded} of ${photos.length} photo(s) attached. ${error.message} Retry the remaining photos.` : error.message)
    } finally { setBusy(false) }
  }

  return <section className="waste-report-form" id="waste-report"><h2>Report island waste</h2>
    <p>Share a location for a collector. Your account name and email are visible only to the Super Admin and your assigned collector. Reports appear in the Explorer only after review and privacy grouping.</p>
    {account.status === 'loading' && <p role="status">Checking your sign-in...</p>}
    {account.status === 'error' && <p role="alert">Sign-in status is unavailable. Reload this page and try again.</p>}
    {account.status === 'signed-out' && <p>Sign in with a visitor account to report waste. <a href="#/login">Sign in or create an account</a></p>}
    {account.status === 'ready' && <>
      <p className="waste-report-identity"><strong>Reporting as {account.user.name}</strong><span>Contact email: {account.user.email || 'Missing from your account'}</span></p>
      {!account.user.email ? <p role="alert">Your account needs a contact email before you can report waste.</p> : <form onSubmit={submit}>
        <label>Waste category <select value={category} onChange={event => setCategory(event.target.value)} disabled={!!pendingReport}>
          {['plastic', 'glass', 'metal', 'mixed', 'other'].map(value => <option key={value} value={value}>{value}</option>)}
        </select></label>
        <label>Description (optional) <textarea value={description} onChange={event => setDescription(event.target.value)} maxLength="1000" rows="3" disabled={!!pendingReport} placeholder="Describe the waste or nearby landmark." /></label>
        <label>Waste photos (optional, up to 3) <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={!!pendingReport} onChange={event => {
          const selected = [...(event.target.files || [])]
          if (selected.length > 3 || selected.some(file => !photoTypes.has(file.type) || file.size > maxPhotoBytes)) {
            setPhotos([]); event.target.value = ''; setNotice('Choose up to three JPEG, PNG or WebP photos, each up to 3 MiB.'); return
          }
          setPhotos(selected); setNotice('')
        }} /></label>
        {photos.length > 0 && <p>{photos.length} photo(s) selected.</p>}
        <div><button type="button" onClick={capture} disabled={!!pendingReport}>Use current location / retry</button><p role="status">{gpsStatus}</p></div>
        <label>Or paste a Google Maps location link <input type="url" value={linkText} onChange={event => setLinkText(event.target.value)} placeholder="https://maps.app.goo.gl/..." maxLength="2048" disabled={!!pendingReport} /></label>
        {linkText.trim() && <p role={link ? 'status' : 'alert'}>{link ? link.coordinates ? 'Valid Maps link; coordinates found.' : 'Valid Maps link; coordinates unavailable until a collector opens it.' : 'Enter a supported Google Maps link.'}</p>}
        {preview && <p>Location preview: <a href={preview} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>{gps && ` - ${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)}`}</p>}
        <label><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} disabled={!!pendingReport} /> Allow an approved report to contribute to a generalized public area marker (only when coordinates are available).</label>
        <button type="submit" disabled={busy || (!pendingReport && !gps && !link)}>{pendingReport ? 'Retry remaining photos' : 'Submit waste report'}</button>
        {notice && <p role="status">{notice}</p>}
      </form>}
    </>}
  </section>
}
