import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '../../../shared/Brand'
import { CATEGORY_BY_ID, LOCATION_CATEGORIES } from './locationCategories.js'
import { bookingAction, coordinateText, copyCoordinates, filterLocations, loadLocations, locationCounts, safeLocationUrl } from './locationData.js'
import { createLocationMarkers } from './locationMarkers.js'
import { displayPoiName, filterPois, loadPoiDataset, poiAddress, POI_CATEGORIES, POI_CATEGORY_BY_ID, withoutApprovedDuplicates } from './poiData.js'

export function LocationImage({ image }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return <figure><img src={image.src} alt={image.alt} loading="lazy" onError={() => setFailed(true)} /><figcaption>{image.credit}</figcaption></figure>
}

function CoordinateActions({ location, onFocus }) {
  const [message, setMessage] = useState('')
  async function copy() {
    try { await copyCoordinates(location.coordinates); setMessage('Coordinates copied.') }
    catch { setMessage('Copy unavailable on this device.') }
  }
  return <div className="explorer-coordinate-actions">
    <button type="button" onClick={copy}>Copy coordinates</button>
    <button type="button" onClick={() => onFocus(location)}>Focus on map</button>
    {message && <span role="status">{message}</span>}
  </div>
}

function OptionalPlaceFacts({ location, address }) {
  const website = safeLocationUrl(location.website)
  const plainWebsite = !website && typeof location.website === 'string' && /^http:\/\/[^\s]+$/i.test(location.website) ? location.website : null
  return <>
    {address && <div><dt>Address</dt><dd>{address}</dd></div>}
    {location.phone && <div><dt>Phone</dt><dd>{location.phone}</dd></div>}
    {location.openingHours && <div><dt>Opening hours</dt><dd>{location.openingHours}</dd></div>}
    {website && <div><dt>Website</dt><dd><a href={website} target="_blank" rel="noreferrer">Visit website<span className="explorer-sr-only"> (opens in a new tab)</span></a></dd></div>}
    {plainWebsite && <div><dt>Website</dt><dd>{plainWebsite}</dd></div>}
  </>
}

export function LocationDetails({ location, onClose, onFocus }) {
  const title = useRef(null)
  const category = CATEGORY_BY_ID[location.category]
  const reservationUrl = bookingAction(location)
  const businessDetails = location.verification.status === 'verified' && /^#\/business\/[a-f\d]{24}$/i.test(location.detailsUrl)
  useEffect(() => { title.current?.focus({ preventScroll: !window.matchMedia('(max-width: 700px)').matches }) }, [location.id])
  return <section className="explorer-location-details" aria-labelledby="location-details-title">
    <button className="explorer-back-button" type="button" onClick={onClose}>Back to places</button>
    <div className="explorer-location-category" style={{ color: category.color }}><Icon name={category.icon} size={22} />{category.label}</div>
    <h2 id="location-details-title" tabIndex={-1} ref={title}>{location.name}</h2>
    <span className={`explorer-verification ${location.verification.status}`}>{location.verification.status === 'verified' ? 'Verified location' : 'Development data · unverified'}</span>
    {location.description && <p>{location.description}</p>}
    {location.images.map(image => <LocationImage key={image.src} image={image} />)}
    <dl>
      <div><dt>Verification</dt><dd>{location.verification.note}{location.verification.reviewedAt && ` Reviewed ${location.verification.reviewedAt}.`}</dd></div>
      <div><dt>Coordinates</dt><dd>{coordinateText(location.coordinates)} <small>(latitude, longitude)</small></dd></div>
      <OptionalPlaceFacts location={location} address={typeof location.address === 'string' ? location.address : poiAddress(location.address)} />
      {location.positionNote && <div><dt>Map position</dt><dd>{location.positionNote}</dd></div>}
    </dl>
    <CoordinateActions key={location.id} location={location} onFocus={onFocus} />
    {location.restrictions.length > 0 && <div className="explorer-access-note"><h3>Safety &amp; access</h3><ul>{location.restrictions.map(text => <li key={text}>{text}</li>)}</ul></div>}
    {location.scuba && <div className="explorer-access-note"><h3>Scuba operator and eligibility</h3><p>{location.scuba.operatorName}: {location.scuba.note}</p><ul>{location.scuba.eligibility.map(text => <li key={text}>{text}</li>)}</ul><a href={location.scuba.eligibilitySourceUrl} target="_blank" rel="noreferrer">Eligibility source</a></div>}
    {location.category === 'emergency' && location.verification.status !== 'verified' && <p className="explorer-access-note">Facility services and operating hours are unverified. This preview is not an emergency dispatch or navigation service.</p>}
    <div className="explorer-location-actions">
      <a href={location.detailsUrl} target="_blank" rel="noreferrer">{businessDetails ? 'View related DweepOne business' : location.detailsLabel || 'View location details'}<span className="explorer-sr-only"> (opens in a new tab)</span></a>
      {reservationUrl && <a className="explorer-booking" href={reservationUrl}>View reservation options</a>}
    </div>
    <p className="explorer-location-source">Source: <a href={location.source.url} target="_blank" rel="noreferrer">{location.source.label}<span className="explorer-sr-only"> (opens in a new tab)</span></a>{location.source.retrievedAt && ` · ${location.source.retrievedAt}`}</p>
  </section>
}

export function PoiDetails({ location, onClose, onFocus }) {
  const title = useRef(null)
  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [location.id])
  const category = CATEGORY_BY_ID[location.placeCategory] || POI_CATEGORY_BY_ID[location.category]
  return <section className="explorer-location-details" aria-labelledby="location-details-title">
    <button className="explorer-back-button" type="button" onClick={onClose}>Back to places</button>
    <div className="explorer-location-category" style={{ color: category.color }}><Icon name={category.icon} size={22} />{category.label}</div>
    <h2 id="location-details-title" tabIndex={-1} ref={title}>{location.name}</h2>
    {location.nameBn && location.nameBn !== location.name && <p lang="bn">{location.nameBn}</p>}
    {location.nameEn && location.nameEn !== location.name && <p lang="en">{location.nameEn}</p>}
    <span className="explorer-verification development">OSM mapped place · unverified</span>
    {location.description && <p>{location.description}</p>}
    <dl>
      <div><dt>Coordinates</dt><dd>{coordinateText(location.coordinates)} <small>(latitude, longitude)</small></dd></div>
      <OptionalPlaceFacts location={location} address={poiAddress(location.address)} />
    </dl>
    <CoordinateActions key={location.id} location={location} onFocus={onFocus} />
    <div className="explorer-location-actions"><a href={location.source.url} target="_blank" rel="noreferrer">View OpenStreetMap record<span className="explorer-sr-only"> (opens in a new tab)</span></a></div>
    <p className="explorer-location-source">Source: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> · ODbL · retrieved {location.source.retrievedAt}</p>
  </section>
}

export default function LocationExplorer({ viewer, Cesium, mapReady, markersVisible = true, collapsed = false, onToggleSidebar = () => {}, onOpenSidebar = () => {}, repository = loadLocations }) {
  const [data, setData] = useState({ status: 'loading', locations: [], issues: [] })
  const [poiData, setPoiData] = useState({ status: 'loading', locations: [] })
  const [attempt, setAttempt] = useState(0)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [language, setLanguage] = useState(() => typeof navigator !== 'undefined' && navigator.language?.startsWith('bn') ? 'bn' : 'en')
  const [selectedId, setSelectedId] = useState(null)
  const [clusterIds, setClusterIds] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const [markerError, setMarkerError] = useState('')
  const markers = useRef(null)
  const search = useRef(null)
  const results = useRef(null)
  const lastSelection = useRef(null)
  const restoreResultFocus = useRef(false)
  const callbacks = useRef({})
  const pois = useMemo(() => withoutApprovedDuplicates(poiData.locations, data.locations), [poiData.locations, data.locations])
  const filtered = useMemo(() => [
    ...filterLocations(data.locations, query, category),
    ...filterPois(pois, query, category).map(poi => ({ ...poi, name: displayPoiName(poi, language) })),
  ].filter(location => !clusterIds || clusterIds.includes(location.id)).sort((a, b) => a.name.localeCompare(b.name)), [data.locations, pois, query, category, language, clusterIds])
  const selected = filtered.find(location => location.id === selectedId)
  const counts = useMemo(() => {
    const result = locationCounts(data.locations)
    for (const poi of pois) {
      result[poi.category] = (result[poi.category] || 0) + 1
      if (poi.placeCategory) result[poi.placeCategory] = (result[poi.placeCategory] || 0) + 1
    }
    return result
  }, [data.locations, pois])
  const anyReady = data.status === 'ready' || poiData.status === 'ready'

  useEffect(() => {
    const abort = new AbortController()
    let disposed = false
    const timeout = window.setTimeout(() => {
      abort.abort()
      if (!disposed) setData({ status: 'error', locations: [], issues: [] })
    }, 15000)
    setData(value => ({ ...value, status: 'loading' }))
    repository({ baseUrl: import.meta.env.BASE_URL, signal: abort.signal }).then(result => {
      if (!abort.signal.aborted) setData({ ...result, status: 'ready' })
    }).catch(() => {
      if (!abort.signal.aborted) setData({ status: 'error', locations: [], issues: [] })
    }).finally(() => window.clearTimeout(timeout))
    return () => { disposed = true; window.clearTimeout(timeout); abort.abort() }
  }, [attempt, repository])

  useEffect(() => {
    const abort = new AbortController()
    setPoiData(value => ({ ...value, status: 'loading' }))
    loadPoiDataset({ baseUrl: import.meta.env.BASE_URL, signal: abort.signal }).then(result => {
      if (!abort.signal.aborted) setPoiData({ ...result, status: 'ready' })
    }).catch(() => { if (!abort.signal.aborted) setPoiData({ status: 'error', locations: [] }) })
    return () => abort.abort()
  }, [attempt])

  function selectLocation(location) {
    onOpenSidebar()
    lastSelection.current = location.id
    setSelectedId(location.id)
    setExpanded(true)
    focusLocation(location)
  }
  function focusLocation(location) { markers.current?.flyTo(location) }
  callbacks.current = {
    onSelect: selectLocation,
    onCluster: members => { onOpenSidebar(); setSelectedId(null); setClusterIds(members.map(location => location.id)); setExpanded(true); search.current?.focus({ preventScroll: true }) },
  }
  useEffect(() => {
    if (!viewer || !Cesium || !mapReady) return
    setMarkerError('')
    const layer = createLocationMarkers(viewer, Cesium, {
      onSelect: location => callbacks.current.onSelect(location), onCluster: members => callbacks.current.onCluster(members),
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    })
    markers.current = layer
    let cancelled = false
    layer.ready.catch(() => { if (!cancelled) setMarkerError('Map markers could not load. You can still browse the place list.') })
    return () => { cancelled = true; layer.destroy(); markers.current = null }
  }, [viewer, Cesium, mapReady])
  useEffect(() => { markers.current?.update(filtered, selected?.id) }, [filtered, selected?.id, viewer, Cesium, mapReady])
  useEffect(() => { markers.current?.setVisible(markersVisible) }, [markersVisible, viewer, Cesium, mapReady])
  useEffect(() => { if (selectedId && !selected) setSelectedId(null) }, [selectedId, selected])
  useEffect(() => {
    if (selected || !restoreResultFocus.current) return
    restoreResultFocus.current = false
    const button = [...(results.current?.querySelectorAll('[data-location-id]') || [])].find(item => item.dataset.locationId === lastSelection.current)
    ;(button || search.current)?.focus({ preventScroll: true })
  }, [selected])

  function closeDetails() {
    restoreResultFocus.current = true
    setSelectedId(null)
  }
  function resetFilters() { setQuery(''); setCategory('all'); setClusterIds(null); setSelectedId(null); search.current?.focus() }
  function moveResultFocus(event) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    const buttons = [...results.current.querySelectorAll('[data-location-id]')]
    const index = buttons.indexOf(document.activeElement)
    if (index < 0) return
    event.preventDefault()
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length
    buttons[next]?.focus()
  }

  return <aside className={`explorer-discovery ${expanded || selected ? 'is-expanded' : ''} ${collapsed ? 'is-collapsed' : ''}`} aria-label="Find places on the island" onKeyDown={event => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    event.stopPropagation()
    if (selected) closeDetails()
    else if (query || category !== 'all' || clusterIds) resetFilters()
    else { setExpanded(false); search.current?.focus() }
  }}>
    <button className="explorer-sidebar-toggle" type="button" aria-expanded={!collapsed} aria-controls="explorer-sidebar-content" aria-label={collapsed ? 'Show place browser' : 'Hide place browser'} onClick={onToggleSidebar}><Icon name="explore" size={19} /><span>{collapsed ? 'Show places' : 'Hide places'}</span></button>
    <div id="explorer-sidebar-content" className="explorer-discovery-content">
    <div className="explorer-discovery-top">
      <span className="explorer-eyebrow">YOUR ISLAND, AT A GLANCE</span>
      <h2>Find your next stop.</h2>
      <form role="search" onSubmit={event => { event.preventDefault(); setExpanded(true); results.current?.querySelector('[data-location-id]')?.focus() }}>
        <label className="explorer-sr-only" htmlFor="island-location-search">Search island locations</label>
        <div className="explorer-search-input"><Icon name="explore" size={20} /><input id="island-location-search" ref={search} type="search" placeholder="Search places or categories" autoComplete="off" value={query} aria-controls="island-location-results" onChange={event => { setQuery(event.target.value); setClusterIds(null); setSelectedId(null); setExpanded(true) }} onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); setExpanded(true); requestAnimationFrame(() => results.current?.querySelector('[data-location-id]')?.focus()) }
        }} />{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); search.current?.focus() }}>×</button>}</div>
      </form>
      <div className="explorer-categories" role="group" aria-label="Filter locations by category">
        <button type="button" aria-pressed={category === 'all'} onClick={() => { setCategory('all'); setSelectedId(null); setClusterIds(null) }}>All places</button>
        {LOCATION_CATEGORIES.map(item => <button key={item.id} type="button" aria-pressed={category === item.id} aria-label={`${item.label}, ${counts[item.id]} locations`} title={`${item.label} (${counts[item.id]})`} onClick={() => { setCategory(item.id); setSelectedId(null); setClusterIds(null); setExpanded(true) }}><Icon name={item.icon} size={18} />{item.shortLabel}</button>)}
        {POI_CATEGORIES.filter(item => counts[item.id]).map(item => <button key={item.id} type="button" aria-pressed={category === item.id} aria-label={`${item.label}, ${counts[item.id]} OSM mapped places`} title={`${item.label} (${counts[item.id]} OSM)`} onClick={() => { setCategory(item.id); setSelectedId(null); setClusterIds(null); setExpanded(true) }}><Icon name={item.icon} size={18} />{item.shortLabel}</button>)}
      </div>
      <div className="explorer-categories explorer-language-toggle" role="group" aria-label="Map label language"><button type="button" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>English labels</button><button type="button" aria-pressed={language === 'bn'} onClick={() => setLanguage('bn')}>বাংলা labels</button></div>
      <p className="explorer-preview-note">{poiData.status === 'ready' ? `${pois.length} OSM mapped places · individual places unverified. Approved listings remain separate.` : data.status === 'loading' && poiData.status === 'loading' ? 'Loading location sources…' : 'Check each location for its source and verification date.'}</p>
    </div>
    <div className="explorer-results-header">
      <span role="status" aria-live="polite">{!anyReady ? data.status === 'error' && poiData.status === 'error' ? 'Places unavailable' : 'Loading places…' : `${filtered.length} ${filtered.length === 1 ? 'place' : 'places'}${category !== 'all' ? ` · ${(CATEGORY_BY_ID[category] || POI_CATEGORY_BY_ID[category]).shortLabel}` : ' to explore'}`}</span>
      <button className="explorer-mobile-results" type="button" aria-expanded={expanded || !!selected} aria-controls="island-location-results" onClick={() => { if (selected) closeDetails(); setExpanded(value => !value) }}>{expanded || selected ? 'Hide list' : 'Browse places'}</button>
    </div>
    <div className="explorer-results-content" id="island-location-results" ref={results} onKeyDown={moveResultFocus}>
      {markerError && <p role="alert">{markerError}</p>}
      {!anyReady && data.status === 'loading' && poiData.status === 'loading' && <div className="explorer-empty" role="status"><span className="explorer-spinner" />Loading the island directory…</div>}
      {data.status === 'error' && <p role="alert">Approved listings could not load. <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry places</button></p>}
      {poiData.status === 'error' && <p role="alert">OSM mapped places could not load. <button type="button" onClick={() => setAttempt(value => value + 1)}>Retry map data</button></p>}
      {anyReady && <>
        {data.issues.length > 0 && <div className="explorer-data-issue" role="status"><p>{data.issues.map(issue => issue.message).join(' ')} Some places may be missing.</p><button type="button" onClick={() => setAttempt(value => value + 1)}>Retry missing data</button></div>}
        {clusterIds && !selected && <div className="explorer-cluster-context"><span>Places in this map group</span><button type="button" onClick={() => setClusterIds(null)}>Show all results</button></div>}
        {selected ? selected.osmPoi ? <PoiDetails location={selected} onClose={closeDetails} onFocus={focusLocation} /> : <LocationDetails location={selected} onClose={closeDetails} onFocus={focusLocation} /> : filtered.length > 0 ? <ul className="explorer-place-list">{filtered.map(location => {
          const item = CATEGORY_BY_ID[location.placeCategory || location.category] || POI_CATEGORY_BY_ID[location.category]
          return <li key={location.id}><button type="button" data-location-id={location.id} onClick={() => selectLocation(location)} aria-label={`${location.name}, ${item.label}, ${location.verification.status === 'verified' ? 'verified' : 'OSM data, unverified'}`}><span className="explorer-place-icon" style={{ color: item.color }}><Icon name={item.icon} /></span><span><strong>{location.name}</strong>{location.osmPoi && location.nameBn && location.nameEn && <small lang={language === 'en' ? 'bn' : 'en'}>{language === 'en' ? location.nameBn : location.nameEn}</small>}<small>{item.singular || item.label}</small><span className="explorer-result-verification">{location.verification.status === 'verified' ? 'Verified' : 'OSM mapped · unverified'}</span></span></button></li>
        })}</ul> : <div className="explorer-empty"><Icon name={(CATEGORY_BY_ID[category] || POI_CATEGORY_BY_ID[category])?.icon || 'explore'} size={30} /><h3>No matching places</h3><p>{query ? `Nothing matches “${query}” in this view. Try a different name or category.` : 'No mapped places in this category. This does not establish that a service is absent.'}</p>{category === 'scuba' && !query && <p>For PADI Discover Scuba Diving, participants must be at least 10 and complete a medical questionnaire; an instructor supervises the dive. A doctor’s clearance may be required. <a href="https://www.padi.com/us/en/blog/discover-scuba-diving-faqs" target="_blank" rel="noreferrer">PADI eligibility guidance</a>. No local operator has been verified for this map.</p>}<button type="button" onClick={resetFilters}>Clear filters</button></div>}
      </>}
    </div>
    <p className="explorer-discovery-footer">Select a pin or place to explore. Numbers group nearby places; OSM place details are unverified.</p>
    </div>
  </aside>
}
