import { useState } from 'react'
import { currentLocationLink, parseGoogleMapsLink } from '../../shared/waste-location.js'

export function WasteReportForm() {
  const [gps, setGps] = useState(null)
  const [gpsStatus, setGpsStatus] = useState('Location not captured.')
  const [linkText, setLinkText] = useState('')
  const [category, setCategory] = useState('plastic')
  const [reporterName, setReporterName] = useState('')
  const [reporterContact, setReporterContact] = useState('')
  const [reporterEmail, setReporterEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const link = linkText.trim() ? parseGoogleMapsLink(linkText) : null
  const preview = gps ? currentLocationLink(gps.latitude, gps.longitude) : link?.url

  function capture() {
    if (!navigator.geolocation) { setGpsStatus('This browser does not support location capture. Paste a Google Maps link.'); return }
    setGps(null); setGpsStatus('Requesting precise location…')
    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude, accuracy } = position.coords
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !Number.isFinite(accuracy)) {
        setGpsStatus('Location was incomplete. Retry or paste a Google Maps link.'); return
      }
      setGps({ latitude, longitude, accuracy })
      setGpsStatus(`Location captured (reported accuracy ±${Math.round(accuracy)} m).`)
    }, error => setGpsStatus(error.code === 1
      ? 'Location permission denied. Allow access and retry, or paste a Google Maps link.'
      : 'GPS location unavailable or timed out. Retry or paste a Google Maps link.'),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 })
  }

  async function submit(event) {
    event.preventDefault()
    if (!gps && !link) { setNotice('Capture a location or enter a valid Google Maps link.'); return }
    setBusy(true); setNotice('Submitting…')
    try {
      const response = await fetch('/api/waste-reports', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, reporterName, reporterContact, reporterEmail,
          currentLocation: gps, googleMapsUrl: link?.url, publicMapConsent: consent }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Submission failed.')
      setNotice(`Waste report submitted at ${new Date(result.reportedAt).toLocaleString('en-BD', { timeZone: 'Asia/Dhaka' })} (Bangladesh time). Reference: ${result.id}`)
      setReporterName(''); setReporterContact(''); setReporterEmail('')
      setGps(null); setGpsStatus('Location not captured.'); setLinkText(''); setConsent(false)
    } catch (error) { setNotice(error.message) }
    finally { setBusy(false) }
  }

  return <section className="waste-report-form" id="waste-report"><h2>Report island waste</h2>
    <p>Share a location for a collector. Your contact details are visible only to the Super Admin and your assigned collector. Reports appear in the Explorer only after review and privacy grouping.</p>
    <form onSubmit={submit}>
      <label>Your name <input type="text" value={reporterName} onChange={event => setReporterName(event.target.value)} autoComplete="name" maxLength="100" required /></label>
      <label>Contact number <input type="tel" value={reporterContact} onChange={event => setReporterContact(event.target.value)} autoComplete="tel" maxLength="40" required /></label>
      <label>Email (optional) <input type="email" value={reporterEmail} onChange={event => setReporterEmail(event.target.value)} autoComplete="email" maxLength="254" /></label>
      <label>Waste category <select value={category} onChange={event => setCategory(event.target.value)}>
        {['plastic', 'glass', 'metal', 'mixed', 'other'].map(value => <option key={value} value={value}>{value}</option>)}
      </select></label>
      <div><button type="button" onClick={capture}>Use current location / retry</button><p role="status">{gpsStatus}</p></div>
      <label>Or paste a Google Maps location link <input type="url" value={linkText} onChange={event => setLinkText(event.target.value)} placeholder="https://maps.app.goo.gl/…" maxLength="2048" /></label>
      {linkText.trim() && <p role={link ? 'status' : 'alert'}>{link ? link.coordinates ? 'Valid Maps link; coordinates found.' : 'Valid Maps link; coordinates unavailable until a collector opens it.' : 'Enter a supported Google Maps link.'}</p>}
      {preview && <p>Location preview: <a href={preview} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>{gps && ` · ${gps.latitude.toFixed(6)}, ${gps.longitude.toFixed(6)}`}</p>}
      <label><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /> Allow an approved report to contribute to a generalized public area marker (only when coordinates are available).</label>
      <button type="submit" disabled={busy || (!gps && !link)}>Submit waste report</button>
      {notice && <p role="status">{notice}</p>}
    </form>
  </section>
}
