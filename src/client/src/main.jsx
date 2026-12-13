import { WasteReportForm } from './WasteReportForm'
import HeroScene from './HeroScene'
import { TravelNotices } from './TravelNotices'
import ClientAccountLink from './ClientAccountLink'
import { Account } from '../../shared/panels/Account'
import './service-dock.css'
import VisitorCount from './VisitorCount'
import { RestaurantPage } from './RestaurantReservations'
import { SeaRouteContent, SeaRouteArt, clientSeaRouteCategories } from './SeaRoutePage'
import seaRouteBanner from './assets/searoute-banner.jpg'
import { SeaContent, SeaArt, clientSeaCategories } from './SeaPage'
import seaBanner from './assets/sea-banner.jpg'
import { RideContent, RideArt, clientRideCategories } from './RidePage'
import rideBanner from './assets/ride-banner.jpg'
import { FoodContent, FoodArt, clientFoodCategories } from './FoodPage'
import foodBanner from './assets/food-banner.webp'
import stayBanner from './assets/stay-banner.jpeg'
import { StayContent, StayArt } from './StayPage'
import { stayCategories } from '../../shared/stay-categories'
import { accountLink } from '../../shared/links'
import { Icon, Mark } from '../../shared/Brand'
import { lazy, StrictMode, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import heroImage from './assets/saint-martin-hero-poster.webp'
import ferryImage from './assets/passenger-ferry.png'
import { providerDirectory } from './providerData'
import manifest from './image-manifest.json'
import './styles.css'
import { PlasticLoopHistory } from './PlasticLoopHistory'

const IslandExplorer = lazy(() => import('./explorer/IslandExplorer'))
const BusinessDetails = lazy(() => import('./explorer/BusinessDetails'))
const SOSDirectory = lazy(() => import('./sos/SOSDirectory'))

function managedImage(path, local) {
  return {
    src: manifest[path] || local,
    onError(event) {
      if (event.currentTarget.getAttribute('src') !== local) event.currentTarget.src = local
    },
  }
}

const heroSource = managedImage('src/assets/saint-martin-hero.png', heroImage)
const ferrySource = managedImage('src/assets/passenger-ferry.png', ferryImage)

const categories = [
  {
    id: 'ride', number: '01', eyebrow: 'GET AROUND', title: 'Island rides', icon: 'ride',
    description: 'Choose a simple way to move around the island. Availability and road suitability are confirmed by the owner.',
    accent: '#e8a84a',
    items: clientRideCategories,
  },
  {
    id: 'stay', number: '02', eyebrow: 'REST BY THE SEA', title: 'Stay', icon: 'stay',
    description: 'Find your place by the sea. Explore island stays, discover their views, and plan your visit with the people who host you.',
    accent: '#60a98f',
    items: stayCategories,
  },
  {
    id: 'eat', number: '03', eyebrow: 'TASTE THE ISLAND', title: 'Food & Drinks', icon: 'food',
    description: 'Explore island flavours, discover local food spots, and see what vendors are serving before you visit.',
    accent: '#dc7358',
    items: clientFoodCategories,
  },
  {
    id: 'water', number: '04', eyebrow: 'INTO THE BLUE', title: 'Sea experiences', icon: 'water',
    description: 'Discover snorkeling, diving and boat experiences shared by island operators. Availability is confirmed by the operator and depends on weather and sea conditions.',
    accent: '#4aaab3',
    items: clientSeaCategories,
  },
  {
    id: 'explore', number: '05', eyebrow: 'MAKE A MEMORY', title: 'Explore & enjoy', icon: 'explore',
    description: 'Slow island activities for guests who want local context, beautiful moments and a lighter environmental footprint.',
    accent: '#9c8663',
    items: [
      { title: 'Local guide', subtitle: 'Island orientation and walking routes', meta: 'Private or small-group request', status: 'Book ahead', icon: 'guide' },
      { title: 'Photography', subtitle: 'Portrait and travel photo sessions', meta: 'Sunrise · sunset · couple', status: 'By appointment', icon: 'camera' },
      { title: 'Beach walk', subtitle: 'Self-guided coastal discovery', meta: 'Tide and safety guidance', status: 'Free activity', icon: 'walk' },
      { title: 'Sunset points', subtitle: 'Curated west-coast viewpoints', meta: 'Map and timing guidance', status: 'Free activity', icon: 'sunset' },
      { title: 'Nature learning', subtitle: 'Coral-island ecology stories', meta: 'Low-impact guided sessions', status: 'Guide required', icon: 'nature' },
    ],
  },
  {
    id: 'transfer', number: '06', eyebrow: 'ARRIVE INFORMED', title: 'SeaRoute', icon: 'transfer',
    description: 'Discover passenger ships, ticket assistance and jetty transfers. Confirm sailing schedules and availability directly with your provider.',
    accent: '#758dc0',
    items: clientSeaRouteCategories,
  },
  {
    id: 'essential', number: '07', eyebrow: 'HERE WHEN NEEDED', title: 'Island essentials', icon: 'essential',
    description: 'Important help, small conveniences and responsible-island tools collected into one offline-friendly directory.',
    accent: '#bd6960',
    items: [
      { title: 'Island SOS', subtitle: 'Tourist police and help directory', meta: 'Cached for offline access', status: 'Essential', icon: 'sos' },
      { title: 'Clinic & pharmacy', subtitle: 'Available local health support', meta: 'Hours and capability verified', status: 'Directory', icon: 'clinic' },
      { title: 'Everyday shops', subtitle: 'Water, essentials and supplies', meta: 'Local vendor directory', status: 'Walk-in', icon: 'shop' },
      { title: 'PlasticLoop', subtitle: 'Report and trace island waste', meta: 'Photo · location · collection status', status: 'Community care', icon: 'recycle' },
      { title: 'Connectivity', subtitle: 'Mobile signal and Wi-Fi guidance', meta: 'Coverage varies around the island', status: 'Local guidance', icon: 'signal' },
    ],
  },
]

const serviceNames = { stay: 'Stay', eat: 'Food & Drinks', ride: 'Rides', water: 'Sea Experiences', explore: 'Explore & Enjoy', transfer: 'SeaRoute', essential: 'Island Essentials' }
const primaryServiceIds = ['stay', 'eat', 'ride', 'water', 'transfer']

function LiquidWordmark() {
  return <div className="liquid-wordmark" aria-hidden="true"><svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="liquidGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".84" /><stop offset=".42" stopColor="#b7f1ec" stopOpacity=".42" /><stop offset="1" stopColor="#75c9c7" stopOpacity=".12" /></linearGradient><filter id="liquid" x="-10%" y="-30%" width="120%" height="170%"><feTurbulence type="fractalNoise" baseFrequency=".003 .018" numOctaves="2" seed="8" result="noise"><animate attributeName="baseFrequency" dur="10s" values=".003 .018;.006 .012;.003 .018" repeatCount="indefinite" /></feTurbulence><feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="B" /></filter></defs><text x="600" y="178" textAnchor="middle" filter="url(#liquid)" fill="url(#liquidGradient)" stroke="rgba(255,255,255,.45)" strokeWidth="1">DWEEP ONE</text></svg></div>
}

function IllustratedPassengerShip() {
  const passengers = [96, 125, 154, 184, 215, 245, 274, 304]
  return <svg className="passenger-ship" viewBox="0 0 430 230" aria-label="Passenger ship arriving at Saint Martin's Island" role="img">
    <g className="ship-smoke"><circle cx="112" cy="32" r="8" /><circle cx="99" cy="19" r="12" /><circle cx="82" cy="7" r="16" /></g>
    <g className="ship-body">
      <path className="ship-shadow" d="M35 187c76 17 284 18 361-2-20 31-53 38-85 39H117c-34-1-61-13-82-37Z" />
      <path className="ship-hull" d="M27 157h378l-21 50c-8 15-28 18-49 18H104c-29-1-49-14-60-35l-17-33Z" />
      <path className="ship-keel" d="M50 190c91 11 240 12 338-1l-7 17c-7 13-26 17-47 17H105c-24-1-42-10-55-33Z" />
      <path className="ship-deck" d="M61 125h306l25 32H40l21-32Z" />
      <path className="ship-cabin" d="M92 74h226l42 51H68l24-51Z" />
      <path className="ship-roof" d="M105 62h193l26 14H88l17-14Z" />
      <path className="ship-bridge" d="M136 34h108l30 28H118l18-28Z" />
      <path className="ship-window" d="M147 43h35v13h-44l9-13Zm44 0h39l13 13h-52V43ZM103 86h39v22H91l12-22Zm51 0h45v22h-45V86Zm57 0h45v22h-45V86Zm57 0h40l18 22h-58V86Z" />
      <path className="ship-chimney" d="M104 30h28v32h-24l-4-32Z" />
      <path className="ship-rail" d="M63 122h302M79 113v12m27-12v12m27-12v12m27-12v12m27-12v12m27-12v12m27-12v12m27-12v12m27-12v12m27-12v12m27-12v12" />
      {passengers.map((x, index) => <g className="passenger" key={x} style={{ '--delay': `${index * -.17}s` }}><circle cx={x} cy="116" r="6" /><path d={`M${x - 7} 132c1-9 13-9 14 0`} /></g>)}
      <path className="ship-name" d="M169 179h93" /><text x="215" y="176" textAnchor="middle">DWEEP ONE</text>
      <path className="flag-pole" d="M244 34V5" /><path className="flag" d="M246 7h35l-8 9 8 9h-35V7Z" />
    </g>
  </svg>
}

function PassengerShip() {
  return <div className="realistic-ferry" role="img" aria-label="A passenger ferry arriving at Saint Martin's Island">
    <span className="ferry-smoke smoke-a" /><span className="ferry-smoke smoke-b" /><span className="ferry-smoke smoke-c" />
    <img {...ferrySource} alt="" aria-hidden="true" />
    <span className="bow-spray spray-one" /><span className="bow-spray spray-two" />
  </div>
}

function WelcomeVoyage({ stage, onArrived, onEnter }) {
  const vesselRef = useRef(null)
  const departingRef = useRef(false)
  const touchStartRef = useRef(null)
  const wheelRef = useRef({ distance: 0, time: 0 })

  useEffect(() => {
    if (stage !== 'departing' || !vesselRef.current) return undefined
    const vessel = vesselRef.current
    const startTransform = vessel.style.transform || window.getComputedStyle(vessel).transform
    vessel.style.animation = 'none'
    const departure = vessel.animate(
      [
        { transform: startTransform },
        { transform: 'translateX(145vw) translateY(-16px) scale(.82)' },
      ],
      { duration: 900, easing: 'linear', fill: 'forwards' },
    )
    return () => departure.cancel()
  }, [stage])

  const departWithoutReversing = () => {
    if (departingRef.current || stage === 'departing') return
    departingRef.current = true
    const vessel = vesselRef.current
    if (vessel) {
      const currentTransform = window.getComputedStyle(vessel).transform
      vessel.getAnimations().forEach((animation) => animation.cancel())
      vessel.style.animation = 'none'
      vessel.style.transform = currentTransform
    }
    onEnter()
  }

  const handleWheel = (event) => {
    if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    const now = performance.now()
    const previous = wheelRef.current
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1)
    const distance = Math.max(0, (now - previous.time < 250 ? previous.distance : 0) + delta)
    wheelRef.current = { distance, time: now }
    if (distance >= 24) departWithoutReversing()
  }
  const handleTouchMove = (event) => {
    const start = touchStartRef.current
    if (!start || event.touches.length !== 1) {
      touchStartRef.current = null
      return
    }
    const touch = event.touches[0]
    const distance = start.y - touch.clientY
    if (distance >= 40 && distance > Math.abs(start.x - touch.clientX)) departWithoutReversing()
  }

  return <section className={`welcome-voyage ${stage}`} aria-label="Welcome voyage"
    onWheel={handleWheel}
    onTouchStart={event => { touchStartRef.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null }}
    onTouchMove={handleTouchMove}
    onTouchEnd={() => { touchStartRef.current = null }}
    onTouchCancel={() => { touchStartRef.current = null }}>
    <div className="welcome-sky"><div className="welcome-sun" /><div className="cloud cloud-one" /><div className="cloud cloud-two" /></div>
    <div className="welcome-name" aria-hidden="true"><span>WELCOME TO</span><strong>DWEEP ONE</strong></div>
    <div className="distant-island" aria-hidden="true"><i /><i /><i /><span /></div>
    <div ref={vesselRef} className="arrival-vessel" onAnimationEnd={(event) => { if (stage === 'arriving' && ['ship-arrival', 'real-ship-arrival', 'direct-ship-arrival'].includes(event.animationName)) onArrived() }}><div className="ship-bob"><PassengerShip /><span className="ship-wake wake-one" /><span className="ship-wake wake-two" /></div></div>
    <div className="welcome-water" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="welcome-copy"><p><span /> YOUR JOURNEY STARTS HERE</p><h1>Everything you need,<br /><em>waiting on the island.</em></h1><button className={stage === 'arriving' ? 'discover-waiting' : ''} type="button" onClick={departWithoutReversing}><span>DISCOVER</span><i>→</i></button><small>Scroll down or tap Discover to explore the island</small></div>
    <div className="welcome-corner"><span>20.6275° N · 92.3226° E</span><b>Bay of Bengal</b></div>
  </section>
}

function Hero({ loaded, setLoaded, setMenuOpen, menuOpen, onCategory }) {
  const bannerRef = useRef(null)
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = event => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen, setMenuOpen])
  useEffect(() => {
    const services = bannerRef.current.querySelector('.service-dock')
    const root = document.documentElement
    const updateClearance = () => {
      const { top, bottom, height } = services.getBoundingClientRect()
      const clearance = bottom > 0 && top < window.innerHeight
        ? Math.min(height, window.innerHeight - top)
        : 0
      root.style.setProperty('--service-clearance', `${clearance}px`)
      root.style.setProperty('--service-dock-height', `${height}px`)

    }
    const observer = new ResizeObserver(updateClearance)
    observer.observe(services)
    services.addEventListener('transitionend', updateClearance)
    window.addEventListener('scroll', updateClearance, { passive: true })
    window.addEventListener('resize', updateClearance)
    updateClearance()
    return () => {
      observer.disconnect()
      services.removeEventListener('transitionend', updateClearance)
      window.removeEventListener('scroll', updateClearance)
      window.removeEventListener('resize', updateClearance)
      root.style.removeProperty('--service-clearance')
      root.style.removeProperty('--service-dock-height')
    }
  }, [])
  const dock = primaryServiceIds.map((id) => categories.find((category) => category.id === id))
  const dockDetails = {
    stay: { title: 'Places to stay', detail: 'Find a room for your island getaway.', action: 'Explore stays' },
    eat: { title: 'Food & drinks', detail: 'Discover restaurants and local flavours.', action: 'Find food' },
    ride: { title: 'Island rides', detail: 'Explore ways to get around the island.', action: 'Find a ride' },
    water: { title: 'Sea activities', detail: 'Discover experiences out on the water.', action: 'Explore activities' },
    transfer: { title: 'Boat travel', detail: 'Explore sea routes and arrival updates.', action: 'View SeaRoute' },
  }
  return <section ref={bannerRef} className={`landing ${loaded ? 'is-loaded' : ''}`} id="home">
    <HeroScene image={heroSource} onLoad={() => setLoaded(true)}/>
    <header className="topbar"><Mark /><button type="button" className={menuOpen ? 'mobile-nav-backdrop open' : 'mobile-nav-backdrop'} aria-label="Close navigation" onClick={() => setMenuOpen(false)} /><nav className={menuOpen ? 'open' : ''} aria-label="Main navigation"><div className="mobile-nav-heading"><span>Explore Dweep One</span><button type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)}>&times;</button></div><a href="#/island-explorer" onClick={() => setMenuOpen(false)}>Island Explorer</a><a href="#waste-report" onClick={() => setMenuOpen(false)}>Plastic Loop</a><a href="#/travel-notices" onClick={() => setMenuOpen(false)}>Travel notice <i /></a></nav><div className="nav-actions"><ClientAccountLink/><aside className="island-note"><span className="coordinates">20.6275° N<br />92.3226° E</span><span className="rule" /><p><b>Bay of Bengal</b><small>Bangladesh's only coral island</small></p></aside><button className="menu-button" type="button" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button></div></header>
    <section className="hero-copy"><h1>Your island,<br /><em>beautifully connected.</em></h1></section>
    <div className="hero-explorer-stack">
    <a className="globe-entry" href="#/island-explorer" aria-label="Open the 3D Island Explorer">
      <span className="globe-visual" aria-hidden="true"><span className="globe-orbit" /><span className="globe-core"><svg viewBox="0 0 96 96" fill="none" stroke="currentColor" strokeWidth="1.15"><circle cx="48" cy="48" r="34" /><g className="globe-grid"><ellipse cx="48" cy="48" rx="15" ry="34" /><path d="M14 48h68M21 29c17 8 37 8 54 0M21 67c17-8 37-8 54 0" /></g></svg><span className="globe-marker" /></span></span>
      <span className="globe-entry-copy"><small><span /> 3D EXPLORER</small><strong>See the whole island</strong><em>Open the globe ↗</em></span>
    </a>
    <VisitorCount />
    </div>
    <section className="service-dock" aria-labelledby="service-dock-title">
      <div className="dock-label"><span className="dock-eyebrow"><i aria-hidden="true"/> START HERE</span><h2 id="service-dock-title">Your island.<br/>Your next adventure.</h2><p>Stay, eat, ride or explore.<br/>What would you like to do?</p></div>
      <div className="services">{dock.map((service) => <button key={service.id} data-service={service.id} type="button" onClick={() => onCategory(service.id)}>
        <span className="dock-service-top" aria-hidden="true"><span className="dock-service-icon"><Icon name={service.icon} size={26} /></span><span className="dock-service-arrow">↗</span></span>
        <span className="dock-service-copy"><strong>{dockDetails[service.id].title}</strong><em>{dockDetails[service.id].detail}</em></span>
        <span className="dock-service-action">{dockDetails[service.id].action}</span>
      </button>)}</div>
    </section>
  </section>
}

function Dashboard({ activeCategory, setActiveCategory, onReplay }) {
  const [query, setQuery] = useState('')
  const active = categories.find((item) => item.id === activeCategory) || categories[0]
  const filteredItems = useMemo(() => active.items.filter((item) => `${item.title} ${item.subtitle} ${item.meta}`.toLowerCase().includes(query.toLowerCase())), [active, query])
  return <section className="dashboard" id="dashboard">
    <header className="dashboard-header"><Mark /><div className="dashboard-actions"><div className="dash-search"><Icon name="explore" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${active.title.toLowerCase()}…`} aria-label="Search services" /></div><button type="button">EN</button><button className="profile" type="button" aria-label="Profile">T</button></div></header>
    <div className="travel-status" id="travel-status"><span className="status-light" /><div><b>Seasonal island access</b><small>Use authorized vessels only. Always confirm the latest government sailing and overnight-stay rules before travel.</small></div><button type="button">View travel desk <span>→</span></button></div>
    <div className="dashboard-title"><div><p className="dash-kicker">YOUR ISLAND DESK</p><h2>What do you need<br /><em>on the island?</em></h2></div><p>Browse the complete visitor-service blueprint. Listings and bookings will be connected to verified local owners in the next phase.</p></div>
    <div className="category-tabs" role="tablist" aria-label="Service categories">{categories.map((category) => <button type="button" role="tab" aria-selected={category.id === active.id} className={category.id === active.id ? 'active' : ''} key={category.id} onClick={() => { setActiveCategory(category.id); setQuery('') }}><Icon name={category.icon} size={18} /><span>{category.title}</span><small>{category.items.length}</small></button>)}</div>
    <section className="category-browser" style={{ '--category-accent': active.accent }}>
      <div className="category-intro"><div className="category-number">{active.number}</div><div><p>{active.eyebrow}</p><h3>{active.title}</h3><span>{active.description}</span></div><div className="category-art"><Icon name={active.icon} size={92} /></div></div>
      <div className="option-grid">{filteredItems.map((item, index) => <article className="option-card" key={item.title}><div className="option-icon"><Icon name={item.icon} size={29} /></div><div className="option-index">{String(index + 1).padStart(2, '0')}</div><h4>{item.title}</h4><p>{item.subtitle}</p><div className="option-foot"><span>{item.meta}</span><small>{item.status}</small></div><button type="button" aria-label={`Preview ${item.title}`}><span>Preview service</span> ↗</button></article>)}</div>
      {filteredItems.length === 0 && <div className="empty-state">No services match “{query}” in this category.</div>}
    </section>
    <section className="journey-strip"><div><p className="dash-kicker">A COMPLETE VISITOR JOURNEY</p><h3>From mainland to memory.</h3></div><ol><li><b>01</b><span>Plan & arrive</span></li><li><b>02</b><span>Check in</span></li><li><b>03</b><span>Eat & move</span></li><li><b>04</b><span>Explore safely</span></li><li><b>05</b><span>Care for the island</span></li></ol></section>
    <section className="partner-section" id="partners"><div className="partner-copy"><p className="dash-kicker">FOR LOCAL SERVICE OWNERS</p><h3>One island.<br />One operating view.</h3><p>Hotels, restaurants, ride owners, guides and experience operators will each receive a focused workspace for listings, availability and requests.</p><button type="button">Owner workspace comes next <span>→</span></button></div><div className="partner-board"><div className="partner-top"><span>OWNER CONSOLE · BLUEPRINT</span><small>Not connected yet</small></div><div className="partner-stats"><article><Icon name="stay" /><span><b>Stays</b><small>Rooms & availability</small></span><strong>→</strong></article><article><Icon name="food" /><span><b>Food</b><small>Menus & open hours</small></span><strong>→</strong></article><article><Icon name="ride" /><span><b>Rides</b><small>Vehicles & requests</small></span><strong>→</strong></article><article><Icon name="water" /><span><b>Experiences</b><small>Slots & safety review</small></span><strong>→</strong></article></div></div></section>
    <footer className="dashboard-footer"><Mark /><p>Service catalogue blueprint · Demonstration data only</p><button type="button" onClick={onReplay}>Replay arrival voyage ↺</button><a href="#home">Back to island ↑</a></footer>
  </section>
}

function HomeSections({ onCategory, onReplay }) {
  const primaryServices = primaryServiceIds.map((id) => categories.find((category) => category.id === id))
  return <>
    <PlasticLoopHistory />
    <section className="home-process" aria-labelledby="plasticloop-title"><header className="plasticloop-heading"><span className="plasticloop-heading-icon" aria-hidden="true"><Icon name="recycle" size={38}/></span><div><p className="dash-kicker">PLASTICLOOP · CARE FOR OUR ISLAND</p><h2 id="plasticloop-title">A cleaner shore.<br/><em>A brighter tomorrow.</em></h2><p>Help protect the island we love. Report waste and take a small step toward cleaner beaches.</p></div></header><WasteReportForm /></section>
    <section className="service-network" id="provider-network">
      <div className="network-copy"><p className="dash-kicker">A CONNECTED ISLAND NETWORK</p><h2>Local businesses.<br />One visitor experience.</h2><p>Every category leads to its own service page. The public experience stays simple while hotels, kitchens, vehicle owners and activity operators manage only their part.</p><div className="network-note" id="travel-guidance"><span className="status-light" /><div><b>Travel-aware by design</b><small>Seasonal access, weather and operator verification remain visible before any request.</small></div></div></div>
      <div className="network-services">{primaryServices.map((service) => <button type="button" key={service.id} onClick={() => onCategory(service.id)}><Icon name={service.icon} size={25} /><span><b>{serviceNames[service.id]}</b><small>{service.items.length} service options</small></span><strong>↗</strong></button>)}</div>
    </section>
    <footer className="dashboard-footer home-footer"><Mark /><p>Service marketplace blueprint · Demonstration data only</p><button type="button" onClick={onReplay}>Replay arrival voyage ↺</button><a href="#home">Back to banner ↑</a></footer>
  </>
}

function ProviderDirectory({ categoryId }) {
  const directory = providerDirectory[categoryId]
  if (!directory) return null
  return <section className="provider-directory">
    <div className={`provider-banner ${directory.image ? '' : 'no-image'}`}>{directory.image && <div className="provider-media"><img src={directory.image} alt={directory.imageAlt} referrerPolicy="no-referrer" />{directory.secondaryImage && <img src={directory.secondaryImage} alt="Real Saint Martin seafood and food-market scene" referrerPolicy="no-referrer" />}{directory.imageSourceUrl && <a className="provider-banner-credit" href={directory.imageSourceUrl} target="_blank" rel="noreferrer">Real photograph · {directory.imageCredit} ↗</a>}</div>}<div><p className="dash-kicker">PUBLIC CONTACT DIRECTORY · 2026</p><h2>Find a local contact.</h2><p>{directory.note}</p>{directory.image && <small>All directory photographs are sourced from real business, booking, travel or news pages. Each card states whether its image is the exact property or a clearly labelled service-area scene.</small>}</div></div>
    <div className="provider-heading"><div><p className="dash-kicker">CONTACTS FROM YOUR DOCUMENT</p><h3>{directory.providers.length} listings to confirm directly</h3></div><p>Publication here does not prove that a business is operating today or that a number will be answered. Never send payment before confirming identity and terms.</p></div>
    <div className="provider-grid">{directory.providers.map((provider, index) => {
      const phone = provider.contact.match(/0\d[\d ]{8,}/)?.[0]?.replace(/\s/g, '')
      return <article className="provider-card" key={`${provider.name}-${index}`}>
        <div className={`provider-card-photo ${provider.photo ? '' : 'unavailable'}`}>
          {provider.photo ? <img src={provider.photo} alt={provider.photoAlt} loading="lazy" referrerPolicy="no-referrer" onError={(event) => event.currentTarget.parentElement.classList.add('load-failed')} /> : <div className="photo-empty"><Icon name="island" size={25} /><span>Business-specific photo<br />not verified online</span></div>}
          {provider.photo && <span className="photo-fallback">Source image is temporarily unavailable</span>}
          <div className="photo-provenance"><span>{provider.photoMatch || 'Photo unavailable'}</span>{provider.photoSourceUrl && <a href={provider.photoSourceUrl} target="_blank" rel="noreferrer">{provider.photoCredit || 'View source'} ↗</a>}</div>
        </div>
        <div className="provider-card-body"><div className="provider-card-top"><span>{String(index + 1).padStart(2, '0')}</span><small>{provider.status}</small></div><h4>{provider.name}</h4><p className="provider-location"><Icon name="island" size={16} /> {provider.location}</p><div className="provider-contact"><span>PUBLIC CONTACT</span><strong>{provider.contact}</strong>{provider.email && <a href={`mailto:${provider.email}`}>{provider.email}</a>}</div><p className="provider-source">{provider.source}</p>{phone ? <a className="contact-action" href={`tel:${phone}`}>Call public number <span>↗</span></a> : <span className="contact-action disabled">Confirm locally</span>}</div>
      </article>
    })}</div>
  </section>
}

function ServicePage({ categoryId, onBack, onCategory }) {
  const active = categories.find((category) => category.id === categoryId) || categories[0]
  return <section className="service-page" style={{ '--category-accent': active.accent }}>
    <header className="service-page-header"><Mark /><button type="button" onClick={onBack}>← Back to island</button><span>DWEEP ONE · SERVICES</span></header>
    <nav className="service-page-tabs" aria-label="Service pages">{primaryServiceIds.map((id) => { const category = categories.find((item) => item.id === id); return <button type="button" className={id === active.id ? 'active' : ''} aria-current={id === active.id ? 'page' : undefined} key={id} onClick={() => onCategory(id)}><Icon name={category.icon} size={22} /><span>{serviceNames[id]}</span></button> })}</nav>
    <div className={`service-page-hero ${['stay', 'eat', 'ride', 'water', 'transfer'].includes(active.id) ? 'stay-hero' : ''} ${active.id === 'eat' ? 'food-hero' : active.id === 'ride' ? 'ride-hero' : active.id === 'water' ? 'sea-hero' : active.id === 'transfer' ? 'searoute-hero' : ''}`}>{['stay', 'eat', 'ride', 'water', 'transfer'].includes(active.id) && <img className="stay-hero-photo" src={active.id === 'transfer' ? seaRouteBanner : active.id === 'water' ? seaBanner : active.id === 'ride' ? rideBanner : active.id === 'eat' ? foodBanner : stayBanner} alt="" />}<div className="service-breadcrumb">ISLAND SERVICES / {serviceNames[active.id].toUpperCase()}</div><div className="service-page-title"><div><p>{active.eyebrow}</p><h1>{serviceNames[active.id]}</h1><span>{active.description}</span></div>{active.id === 'stay' ? <StayArt /> : active.id === 'eat' ? <FoodArt /> : active.id === 'ride' ? <RideArt /> : active.id === 'water' ? <SeaArt /> : active.id === 'transfer' ? <SeaRouteArt /> : <div className="service-page-art"><Icon name={active.icon} size={112} /></div>}</div></div>
    {active.id === 'stay' ? <StayContent /> : active.id === 'eat' ? <FoodContent /> : active.id === 'ride' ? <RideContent /> : active.id === 'water' ? <SeaContent /> : active.id === 'transfer' ? <SeaRouteContent /> : <>
    <main className="service-options"><div className="service-options-heading"><div><p className="dash-kicker">AVAILABLE OPTIONS</p><h2>Choose what fits<br /><em>your island plan.</em></h2></div><p>These are presentation-stage service options. Live prices, owner availability and requests will be connected in the next functional phase.</p></div><div className="option-grid">{active.items.map((item, index) => <article className={`option-card ${item.image ? 'has-image' : ''}`} key={item.title}>{item.image && <img className="option-card-image" src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(event) => event.currentTarget.classList.add('load-failed')} />}<div className="option-icon"><Icon name={item.icon} size={29} /></div><div className="option-index">{String(index + 1).padStart(2, '0')}</div><h4>{item.title}</h4><p>{item.subtitle}</p><div className="option-foot"><span>{item.meta}</span><small>{item.status}</small></div><button type="button"><span>View service details</span> ↗</button></article>)}</div></main>
    <ProviderDirectory categoryId={active.id} />
    <section className="service-handoff"><div><p className="dash-kicker">HOW THIS SERVICE WORKS</p><h2>Simple for visitors.<br />Focused for owners.</h2></div><ol><li><b>01</b><span><strong>Browse</strong><small>Compare the right options</small></span></li><li><b>02</b><span><strong>Request</strong><small>Share dates and needs</small></span></li><li><b>03</b><span><strong>Review</strong><small>Owner checks availability</small></span></li><li><b>04</b><span><strong>Confirm</strong><small>Receive the final details</small></span></li></ol></section>
    </>}
    <footer className="service-page-footer"><Mark /><a href="#/account?view=bookings">My bookings</a><button type="button" onClick={onBack}>Return to island banner ↑</button></footer>
  </section>
}

function currentRoute() {
  const path = window.location.hash.slice(2).split('?')[0]
  if (window.location.hash.startsWith('#/')) {
    if (['account', 'login', 'register'].includes(path)) return path
    if (path === 'island-explorer' || path === 'travel-notices') return path
    if (/^restaurant\/[a-f0-9]{24}$/i.test(path)) return path
    if (path === 'island-sos') return path
    if (/^business\/[0-9a-f]{24}$/i.test(path)) return path
    if (path.startsWith('service/')) {
      const id = path.slice('service/'.length)
      if (categories.some(category => category.id === id)) return id
    }
  }
  return 'home'
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [activeCategory, setActiveCategory] = useState('ride')
  const [currentPage, setCurrentPage] = useState(currentRoute)
  const [welcomeStage, setWelcomeStage] = useState(() => currentRoute() === 'home' && window.location.hash !== '#waste-report' ? 'arriving' : 'hidden')
  useEffect(() => { const timer = window.setTimeout(() => setLoaded(true), 160); return () => window.clearTimeout(timer) }, [])
  useEffect(() => {
    document.body.classList.toggle('welcome-locked', welcomeStage !== 'hidden')
    return () => document.body.classList.remove('welcome-locked')
  }, [welcomeStage])
  useEffect(() => {
    const handleHistory = () => {
      const page = currentRoute()
      setCurrentPage(page)
      if (page !== 'home') {
        setWelcomeStage('hidden')
        window.scrollTo(0, 0)
      }
    }
    window.addEventListener('hashchange', handleHistory)
    return () => window.removeEventListener('hashchange', handleHistory)
  }, [])
  useEffect(() => {
    if (currentPage !== 'home' || window.location.hash !== '#waste-report') return
    const frame = window.requestAnimationFrame(() => document.getElementById('waste-report')?.scrollIntoView())
    return () => window.cancelAnimationFrame(frame)
  }, [currentPage])
  const openCategory = (id) => {
    setActiveCategory(id)
    setCurrentPage(id)
    window.history.pushState(null, '', `#/service/${id}`)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const returnHome = () => {
    setCurrentPage('home')
    window.history.pushState(null, '', window.location.pathname)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }
  const enterIsland = () => {
    setWelcomeStage('departing')
    window.setTimeout(() => {
      setWelcomeStage('hidden')
      document.querySelector('#home')?.scrollIntoView({ behavior: 'auto' })
    }, 900)
  }
  const replayVoyage = () => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    setWelcomeStage('arriving')
  }
  if (currentPage === 'account') return <AccountRedirect/>
  if (['login', 'register'].includes(currentPage)) return <Account route={currentPage} registrationRole={currentPage === 'register' ? 'customer' : undefined}/>
  if (currentPage === 'travel-notices') return <TravelNotices page/>
  if (currentPage.startsWith('restaurant/')) return <RestaurantPage restaurantId={currentPage.slice('restaurant/'.length)}/>
  if (currentPage === 'island-explorer') {
    return <Suspense fallback={<main className="island-explorer-loading" role="status">Loading Island Explorer…</main>}><IslandExplorer /></Suspense>
  }
  if (currentPage.startsWith('business/')) {
    return <Suspense fallback={<main className="island-explorer-loading" role="status">Loading business details…</main>}><BusinessDetails placeId={currentPage.slice('business/'.length)} /></Suspense>
  }
  if (currentPage === 'island-sos') {
    return <Suspense fallback={<main className="island-explorer-loading" role="status">Loading Island SOS…</main>}><SOSDirectory /></Suspense>
  }
  return <main>
    {welcomeStage === 'hidden' && <EmergencyAlerts />}
    {welcomeStage !== 'hidden' && <WelcomeVoyage stage={welcomeStage} onArrived={() => setWelcomeStage('ready')} onEnter={enterIsland} />}{currentPage === 'home' ? <><Hero loaded={loaded} setLoaded={setLoaded} menuOpen={menuOpen} setMenuOpen={setMenuOpen} onCategory={openCategory} /><HomeSections onCategory={openCategory} onReplay={replayVoyage} /></> : <ServicePage categoryId={currentPage} onBack={returnHome} onCategory={openCategory} />}<div className={`loading-curtain ${loaded ? 'done' : ''}`} aria-hidden="true"><Mark /></div></main>
}

function AccountRedirect() {
  useEffect(() => {
    const view = new URLSearchParams(window.location.hash.split('?')[1] || '').get('view')
    sessionStorage.setItem('clientAccountView', ['bookings', 'tables'].includes(view) ? view : 'profile')
    window.location.replace(accountLink('home'))
  }, [])
  return null
}

function EmergencyAlerts() {
  const panel = useRef(null)
  return <>
    <button className="emergency-trigger" type="button" aria-haspopup="dialog"
      onClick={() => panel.current.showModal()}>
      <Icon name="notice" size={20} /> Emergency
    </button>
    <dialog ref={panel} className="emergency-panel" aria-labelledby="emergency-title">
      <h2 id="emergency-title">Emergency alerts</h2>
      <a href="tel:999">Call emergency services · 999</a>
      <a href="tel:1090">Hear disaster warnings · 1090</a>
      <a href="https://rapid.ddm.gov.bd/hazard/list">View official hazard updates ↗</a>
      <a href="#/island-sos" onClick={() => panel.current?.close()}>Open cached Island SOS directory</a>
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </>
}

// Keep customer-site bookmarks to the former staff routes working.
function redirectStaffBookmark() {
  const route = window.location.hash.slice(2).split('?')[0]
  if (['vendor/register', 'vendor/dashboard', 'admin/dashboard'].includes(route)) {
    const search = window.location.hash.slice(2 + route.length)
    window.location.replace(accountLink(route) + search)
  }
}
window.addEventListener('hashchange', redirectStaffBookmark)
redirectStaffBookmark()

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
