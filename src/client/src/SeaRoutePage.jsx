import { listingPhotoUrls } from '../../shared/listing-photos'
import { createQrMatrix } from '../../shared/qr'
import { ListingLocation } from './ListingLocation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { seaRouteCategories } from '../../shared/searoute-categories'
import { request } from '../../shared/request'

export const clientSeaRouteCategories = [
  { id: 'visitor-arrivals', title: 'Daily visitor arrival counter', icon: 'ship', description: 'Count incoming ship passengers arriving at Saint Martin today via boarding QR scan.' },
]

export function SeaRouteArt() {
  return <div className="stay-art" aria-hidden="true"><span className="stay-art-sun"><Icon name="ticket" size={38} /></span><span className="stay-art-main"><Icon name="ship" size={88} /></span><span className="stay-art-cottage"><Icon name="luggage" size={42} /></span><span className="stay-art-palm"><Icon name="island" size={42} /></span><span className="stay-art-waves"><Icon name="water" size={34} /></span></div>
}

function QrSvg({ value }) {
  const matrix = useMemo(() => createQrMatrix(value), [value])
  const quiet = 4
  const size = matrix.length + quiet * 2
  const cells = []
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix.length; c++) {
      if (matrix[r][c]) cells.push(`M${c + quiet},${r + quiet}h1v1h-1z`)
    }
  }
  return <svg className="searoute-qr-svg" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="QR code for incoming ship passenger arrival count" shapeRendering="crispEdges">
    <rect width={size} height={size} fill="#fff" />
    <path d={cells.join('')} fill="#122b29" />
  </svg>
}

function SeaRouteCard({ property }) {
  const photos = listingPhotoUrls(property)
  return <article className="stay-property">
    {photos.length ? <img className="stay-cover" src={photos[0]} alt={`${property.name} — owner photo`} loading="lazy" /> : <div className="stay-cover stay-no-photo"><Icon name="ship" size={36} /><span>Photos coming soon</span></div>}
    <div className="stay-property-body"><p className="dash-kicker">{seaRouteCategories.find(type => type.id === property.seaRouteCategory)?.title}</p><h3>{property.name}</h3>{property.location && <p>{property.location}</p>}
      <details><summary>View services & boarding point</summary><p>{property.description}</p><ListingLocation property={property} boarding />{property.services?.length > 0 && <div className="food-menu"><h4>Available travel services</h4><ul>{property.services.map(item => <li key={item._id}><span>{item.name}</span><strong>{new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 2 }).format(item.price)}</strong></li>)}</ul></div>}{photos.length > 0 && <div className="stay-photo-gallery">{photos.map((photo, index) => <a href={photo} key={photo} target="_blank" rel="noreferrer"><img src={photo} alt={`${property.name} — travel service photo ${index + 1}`} loading="lazy" /></a>)}</div>}<p className="stay-property-note">Details, prices and photographs are provided by the vendor. Confirm the route, sailing date, departure time, boarding point and cancellation terms before arranging travel.</p></details>
    </div>
  </article>
}

let activeScanPromise = null

function consumeIncomingScanFromHash() {
  const query = window.location.hash.split('?')[1] || ''
  if (new URLSearchParams(query).get('scan') !== 'incoming') return null
  window.history.replaceState(null, '', '#/service/transfer')
  activeScanPromise = request('sea-route-visitors', {
    direction: 'incoming',
    scanId: crypto.randomUUID(),
  }).finally(() => { activeScanPromise = null })
  return activeScanPromise
}

export function SeaRouteContent() {
  const [properties, setProperties] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const [visitorData, setVisitorData] = useState({ count: 0, date: '' })
  const [visitorStatus, setVisitorStatus] = useState('loading')
  const [visitorError, setVisitorError] = useState('')
  const [welcomeScan, setWelcomeScan] = useState(null)
  const [scanning, setScanning] = useState(false)

  const scanUrl = `${window.location.origin}${window.location.pathname}#/service/transfer?scan=incoming`

  const loadVisitorCount = useCallback(() => {
    setVisitorError('')
    return request('sea-route-visitors').then(data => {
      setVisitorData(data)
      setVisitorStatus('ready')
    }).catch(error => {
      setVisitorError(error.message || 'Unable to load today’s visitor count.')
      setVisitorStatus('error')
    })
  }, [])

  useEffect(() => {
    const interval = window.setInterval(loadVisitorCount, 30_000)
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') loadVisitorCount()
    }
    document.addEventListener('visibilitychange', refreshOnReturn)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refreshOnReturn)
    }
  }, [loadVisitorCount])

  useEffect(() => {
    if (!visitorData.nextUpdateAt) return
    const timer = window.setTimeout(() => {
      setWelcomeScan(null)
      loadVisitorCount()
    }, Math.max(1000, Date.parse(visitorData.nextUpdateAt) - Date.now()))
    return () => window.clearTimeout(timer)
  }, [visitorData.nextUpdateAt, loadVisitorCount])

  const recordIncomingScan = useCallback(() => {
    setScanning(true)
    setVisitorError('')
    setWelcomeScan(null)
    return request('sea-route-visitors', {
      direction: 'incoming',
      scanId: crypto.randomUUID(),
    }).then(data => {
      setVisitorData(data)
      setVisitorStatus('ready')
      if (data.counted) setWelcomeScan({ count: data.count, date: data.date })
      if (data.reason === 'outside-hours') setVisitorError('Arrival scans are accepted only from 6 AM to 6 PM Bangladesh time. Your scan was not counted.')
    }).catch(error => {
      setVisitorError(error.message || 'Could not record the QR scan.')
      setVisitorStatus('error')
    }).finally(() => setScanning(false))
  }, [])

  useEffect(() => {
    let active = true
    setStatus('loading')
    request('businesses?view=searoute').then(data => {
      if (active) { setProperties(data.businesses); setStatus('ready') }
    }).catch(() => { if (active) setStatus('error') })
    return () => { active = false }
  }, [attempt])

  useEffect(() => {
    let active = true
    const runInitialOrHashScan = () => {
      const scanPromise = activeScanPromise || consumeIncomingScanFromHash()
      if (scanPromise) {
        setScanning(true)
        setVisitorError('')
        scanPromise.then(data => {
          if (!active) return
          setVisitorData(data)
          setVisitorStatus('ready')
          if (data.counted) setWelcomeScan({ count: data.count, date: data.date })
          if (data.reason === 'outside-hours') setVisitorError('Arrival scans are accepted only from 6 AM to 6 PM Bangladesh time. Your scan was not counted.')
        }).catch(error => {
          if (!active) return
          setVisitorError(error.message || 'Could not record the QR scan.')
          setVisitorStatus('error')
        }).finally(() => { if (active) setScanning(false) })
        return
      }
      request('sea-route-visitors').then(data => {
        if (active) { setVisitorData(data); setVisitorStatus('ready') }
      }).catch(error => {
        if (active) {
          setVisitorError(error.message || 'Unable to load today’s visitor count.')
          setVisitorStatus('error')
        }
      })
    }
    runInitialOrHashScan()
    window.addEventListener('hashchange', runInitialOrHashScan)
    return () => {
      active = false
      window.removeEventListener('hashchange', runInitialOrHashScan)
    }
  }, [])

  const empty = <div className="stay-empty"><Icon name="camera" size={30} /><div><h3>{status === 'loading' ? 'Checking SeaRoute services…' : status === 'error' ? 'Listings are temporarily unavailable' : 'The island collection is on its way'}</h3><p>{status === 'error' ? 'Please try again shortly to see vendor listings.' : status === 'loading' ? 'Looking for travel services shared by local vendors.' : 'Once vendors add their services, explore their travel options, photos and boarding or service points here.'}</p></div></div>

  return <>
    <main className="stay-content searoute-content">
      <section className="stay-collection" aria-labelledby="searoute-collection-title">
        <div className="stay-collection-heading">
          <div>
            <p className="dash-kicker">THE ISLAND COLLECTION</p>
            <h2 id="searoute-collection-title">Discover Saint Martin’s travel services</h2>
            <p>All vendor-listed crossings and transfer services, in one place. Explore their services, photos and boarding or office locations before you travel.</p>
          </div>
          <Icon name="camera" size={44} />
        </div>

        {welcomeScan && <div className="searoute-welcome-banner" role="status">
          <div>
            <p className="dash-kicker">BOARDING CONFIRMED · NO SIGN-IN NEEDED</p>
            <h3>Welcome to Saint Martin!</h3>
            <p>Your arrival has been added to today’s count ({welcomeScan.count} {welcomeScan.count === 1 ? 'visitor' : 'visitors'} on {welcomeScan.date}). Enjoy your visit to Saint Martin’s Island.</p>
          </div>
          <button type="button" aria-label="Dismiss welcome message" onClick={() => setWelcomeScan(null)}>Dismiss</button>
        </div>}

        <div className="searoute-arrival-tracker" aria-labelledby="searoute-visitor-heading">
          <div className="searoute-arrival-summary">
            <p className="dash-kicker">SAINT MARTIN BOUND · TODAY’S ARRIVALS</p>
            <h3 id="searoute-visitor-heading">Visitors coming to Saint Martin today</h3>
            <div className="searoute-count-display">
              <strong>{visitorStatus === 'ready' ? visitorData.count : '—'}</strong>
              <span>
                {visitorData.count === 1 ? 'visitor today' : 'visitors today'}
                {visitorData.date && <small>Day starting {visitorData.date} at 6 AM · Bangladesh time</small>}
              </span>
            </div>
            <p>Each passenger boarding a ship to Saint Martin scans the entry QR code once — no login required. Outgoing departures from the island do not add to today’s visitor count.</p>
            <p>Scans count from 6 AM to 6 PM Bangladesh time. The saved total stays visible overnight and resets automatically at 6 AM the next day.</p>
            {visitorData.acceptingScans === false && <p role="status">Scanning is closed until 6 AM. The saved total is shown above.</p>}
            <div className="searoute-arrival-actions">
              <button type="button" onClick={recordIncomingScan} disabled={scanning || visitorData.acceptingScans === false}>
                {scanning ? 'Recording scan…' : 'Record 1 incoming QR scan'}
              </button>
            </div>
            {visitorError && <p className="searoute-scan-error" role="alert">{visitorError}</p>}
          </div>
          <div className="searoute-qr-card">
            <QrSvg value={scanUrl} />
            <div>
              <strong>Incoming ship boarding QR</strong>
              <small>Scan without logging in when boarding a ship to Saint Martin.</small>
              <a href="#/service/transfer?scan=incoming">Open scan link ↗</a>
            </div>
          </div>
        </div>

        {status === 'error' && <div className="stay-load-error" role="alert">We couldn’t load the SeaRoute collection. <button type="button" onClick={() => setAttempt(value => value + 1)}>Try again</button></div>}
        {properties.length ? <div className="stay-property-grid">{properties.map(property => <SeaRouteCard key={property._id} property={property} />)}</div> : empty}
      </section>
    </main>
  </>
}
