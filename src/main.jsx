import { StrictMode, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import heroImage from './assets/saint-martin-hero.png'
import ferryImage from './assets/passenger-ferry.png'
import { providerDirectory } from './providerData'
import manifest from './image-manifest.json'
import './styles.css'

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
    items: [
      { title: 'Cycle rental', subtitle: 'Quiet, flexible island travel', meta: 'Hourly · half-day · full-day', status: 'Common service', icon: 'cycle' },
      { title: 'Motorbike ride', subtitle: 'Owner-operated or rental request', meta: 'Licence and operator check required', status: 'Verify locally', icon: 'bike' },
      { title: 'Scooty ride', subtitle: 'Easy short-distance travel', meta: 'Availability varies by operator', status: 'Verify locally', icon: 'scooty' },
      { title: 'Rickshaw van', subtitle: 'The familiar local island ride', meta: 'Passenger and luggage trips', status: 'Common service', icon: 'van' },
      { title: 'Easy-bike', subtitle: 'Battery-assisted local transport', meta: 'Route and access may be limited', status: 'Ask operator', icon: 'easy' },
    ],
  },
  {
    id: 'stay', number: '02', eyebrow: 'REST BY THE SEA', title: 'Stay', icon: 'stay',
    description: 'Bring hotels, resorts and small local stays into one availability catalogue with clear policies and verified ownership.',
    accent: '#60a98f',
    items: [
      { title: 'Hotels & resorts', subtitle: 'Rooms with property facilities', meta: 'Standard · deluxe · family rooms', status: 'Seasonal stay', icon: 'hotel', image: 'https://api.resortian.com/images/blogs/1779609864112-c8c94772b0eec70b.webp' },
      { title: 'Motels & guesthouses', subtitle: 'Practical value accommodation', meta: 'Private and shared facilities', status: 'Seasonal stay', icon: 'guest', image: 'https://www.tripsilo.com/uploads/images/hotels/slider/497765_2020-12-03.jpg' },
      { title: 'Eco-cottages', subtitle: 'Small-scale island stays', meta: 'South beach and village areas', status: 'Verify owner', icon: 'cottage', image: 'https://www.bdbooking.com/upload/property/hotel/02272021235345395603b3df9508a2.jpg' },
      { title: 'Group stays', subtitle: 'Rooms for families and tour groups', meta: 'Capacity checked per property', status: 'On request', icon: 'group', image: 'https://www.snstwinbeach.com/admin/public/settingImage/67111f143f89b.jpeg' },
    ],
  },
  {
    id: 'eat', number: '03', eyebrow: 'TASTE THE ISLAND', title: 'Food & dining', icon: 'food',
    description: 'Discover open kitchens, compare menus and request meals without losing the character of local island businesses.',
    accent: '#dc7358',
    items: [
      { title: 'Restaurants', subtitle: 'Local meals and familiar favourites', meta: 'Breakfast · lunch · dinner', status: 'Open hours vary', icon: 'restaurant' },
      { title: 'Fresh seafood', subtitle: 'Market catch prepared locally', meta: 'Price and catch confirmed daily', status: 'Daily catch', icon: 'fish' },
      { title: 'Cafés & tea', subtitle: 'Tea, snacks and relaxed stops', meta: 'Near jetty and village areas', status: 'Walk-in', icon: 'cafe' },
      { title: 'Coconut & fruit', subtitle: 'Simple island refreshments', meta: 'Local stalls and small vendors', status: 'Walk-in', icon: 'coconut' },
      { title: 'Meal plans', subtitle: 'Pre-arranged meals for a stay', meta: 'Hotel and group packages', status: 'Pre-order', icon: 'meal' },
    ],
  },
  {
    id: 'water', number: '04', eyebrow: 'INTO THE BLUE', title: 'Sea experiences', icon: 'water',
    description: 'Water activities are routed only to verified operators and remain subject to weather, equipment and on-site safety review.',
    accent: '#4aaab3',
    items: [
      { title: 'Guided snorkeling', subtitle: 'Shore or boat-based reef viewing', meta: 'Briefing and guide included', status: 'Verified operator', icon: 'snorkel' },
      { title: 'Discover scuba', subtitle: 'A supervised first dive experience', meta: 'Not a diving certification', status: 'Review required', icon: 'scuba' },
      { title: 'Certified scuba', subtitle: 'Dives for eligible certified guests', meta: 'Certification and conditions checked', status: 'Review required', icon: 'dive' },
      { title: 'Island hopping', subtitle: 'Guided trips to nearby shores', meta: 'Boat, guide and route confirmation', status: 'Weather dependent', icon: 'island' },
      { title: 'Chera Dwip boat', subtitle: 'Local boat or speedboat excursion', meta: 'Tide and access restrictions apply', status: 'Seasonal route', icon: 'boat' },
    ],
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
    id: 'transfer', number: '06', eyebrow: 'ARRIVE INFORMED', title: 'Travel & transfer', icon: 'transfer',
    description: 'A clear route from the mainland to the island, with freshness labels for schedules and authorization notices.',
    accent: '#758dc0',
    items: [
      { title: 'Authorized ship', subtitle: 'Mainland-to-island passenger travel', meta: 'Government clearance required', status: 'Seasonal service', icon: 'ship' },
      { title: 'Ticket assistance', subtitle: 'Compare approved operator options', meta: 'Identity and date required', status: 'Source checked', icon: 'ticket' },
      { title: 'Jetty transfer', subtitle: 'Arrival pickup and luggage support', meta: 'Property or local operator', status: 'Pre-arrange', icon: 'luggage' },
      { title: 'Travel notices', subtitle: 'Sailing, weather and access updates', meta: 'Source and timestamp always shown', status: 'Freshness checked', icon: 'notice' },
    ],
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

const pathMap = {
  ride: 'M5 18h3l3-8h8l3 8h2M8 18a3 3 0 1 0 0 .1M21 18a3 3 0 1 0 0 .1M11 10l-2-3h3',
  stay: 'M4 21V9l8-6 8 6v12M8 21v-8h8v8M10 16h4', food: 'M7 3v8M4 3v5c0 2 6 2 6 0V3M7 11v10M17 3v18M17 3c4 3 4 8 0 10',
  water: 'M3 15c3-2 5 2 8 0s5 2 10 0M3 20c3-2 5 2 8 0s5 2 10 0M12 12V3M8 7l4-4 4 4', explore: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3-12-2 4-4 2 2-4 4-2Z',
  transfer: 'M3 17h18M6 17l2-9h8l2 9M9 8V4h6v4M5 21h14', essential: 'M12 3v18M3 12h18M6 6l12 12M18 6 6 18',
  cycle: 'M6 17a4 4 0 1 0 0 .1M18 17a4 4 0 1 0 0 .1M6 17l4-8 4 8m-8 0h12l-5-8h4M9 6h3', bike: 'M4 17h3l3-7h7l3 7M7 17a3 3 0 1 0 0 .1M20 17a3 3 0 1 0 0 .1M10 10 8 7m8 0 1-3h2', scooty: 'M6 18a2.5 2.5 0 1 0 0 .1M19 18a2.5 2.5 0 1 0 0 .1M6 18h8c2 0 3-1 3-3l-1-8h3M9 14h7',
  van: 'M3 8h14l4 5v5h-2M5 18H3V8m4 10h8M7 18a2 2 0 1 0 0 .1M17 18a2 2 0 1 0 0 .1M17 10h2', easy: 'M4 17h16M6 17V9h10l3 8M8 9V6h5M7 17a2 2 0 1 0 0 .1M18 17a2 2 0 1 0 0 .1',
  hotel: 'M5 21V4h14v17M8 8h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2M3 21h18', guest: 'M4 21V9l8-5 8 5v12M9 21v-6h6v6M8 11h2m4 0h2', cottage: 'M3 11l9-8 9 8M5 10v11h14V10M9 21v-7h6v7', group: 'M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-2a3 3 0 1 0 0-6M2 21v-3c0-3 3-5 6-5s6 2 6 5v3m0-8c4 0 7 2 7 5v3',
  restaurant: 'M6 3v8m-3-8v5c0 2 6 2 6 0V3M6 11v10m11-18v18m0-18c4 3 4 8 0 10', fish: 'M3 12s4-6 10-6c4 0 7 3 8 6-1 3-4 6-8 6-6 0-10-6-10-6Zm18 0 2-3v6l-2-3ZM9 10h.1', cafe: 'M4 7h13v7a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V7Zm13 2h2a3 3 0 0 1 0 6h-2M7 3h7', coconut: 'M12 9c5 0 8 3 8 7s-3 6-8 6-8-2-8-6 3-7 8-7Zm0 0c-1-4 1-7 4-8m-4 8C9 6 8 3 9 1', meal: 'M4 5h16v14H4zM8 9h8m-8 4h5',
  snorkel: 'M4 10v4c0 3 2 5 5 5s5-2 5-5v-3h4m-3-5h5v5h-5zM4 10h10M6 7h2m2 0h2', scuba: 'M6 6h12v8H6zM9 10h2m4 0h1M12 14v7m-4-2 4 2 4-2M4 8H2v5h4', dive: 'M5 5h14v8H5zM8 9h3m4 0h1M12 13v8m-5-3 5 3 5-3M3 7H1v5h4', island: 'M3 19c5-2 13-2 18 0M9 17c1-5 3-8 7-11M12 9c-3-3-5-2-6 0m6-1c-1-4 2-5 5-4m-3 3c3-2 5-1 6 1', boat: 'M3 14h18l-3 6H7l-4-6Zm6 0V5h6v9M7 9h10M3 22c3-2 5 2 8 0s5 2 10 0',
  guide: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9v-3c0-3 3-5 7-5s7 2 7 5v3M12 16v5', camera: 'M4 7h4l2-3h4l2 3h4v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', walk: 'M13 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-2 3-2 5 3 2-2 6m1-8 4 1 2 5m-7-6-4 3', sunset: 'M4 18h16M6 14a6 6 0 0 1 12 0M12 2v4M4 7l3 3m13-3-3 3', nature: 'M20 4C11 4 5 8 5 15c0 3 2 5 5 5 7 0 10-7 10-16ZM5 21c3-6 7-9 13-13',
  ship: 'M3 15h18l-3 5H6l-3-5Zm5 0V6h8v9m-6-9V3h4v3M3 22c3-2 5 2 8 0s5 2 10 0', ticket: 'M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6Zm8 2v2m0 2v2m0 2v2', luggage: 'M7 8h10v13H7zM10 8V4h4v4M5 11h14M10 21v2m4-2v2', notice: 'M12 3 3 20h18L12 3Zm0 6v5m0 3h.1',
  sos: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z', clinic: 'M5 3h14v18H5zM9 8h6m-3-3v6M8 15h2m4 0h2m-8 3h2m4 0h2', shop: 'M4 10v11h16V10M3 10l2-6h14l2 6M8 21v-7h5v7M3 10c1 3 4 3 5 0 1 3 4 3 5 0 1 3 4 3 5 0', recycle: 'm7 7 3-5 3 5m-3-5v7M6 10l-5 3 3 5m-3-5h8m4 7 5 1 2-4m-2 4-4-7', signal: 'M4 18a11 11 0 0 1 16 0M7 15a7 7 0 0 1 10 0m-7 3a3 3 0 0 1 4 0m-2 3h.1',
}

function Icon({ name, size = 24 }) {
  return <svg className="line-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={pathMap[name] || pathMap.explore} /></svg>
}

function Mark() {
  return <a className="brand" href="#home" aria-label="Dweep One home"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 5C24 1 36 8 38 19c2 12-8 25-20 24C8 42 5 31 8 22c2-7 1-13 5-17Z" /><path d="M16 29c5-1 8 1 12-1 4-1 6-5 7-8M14 35c5-1 8 2 13 0" /></svg><span><strong>DWEEP ONE</strong><small>Saint Martin's Island</small></span></a>
}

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
    const vessel = vesselRef.current
    if (vessel) {
      const currentTransform = window.getComputedStyle(vessel).transform
      vessel.getAnimations().forEach((animation) => animation.cancel())
      vessel.style.animation = 'none'
      vessel.style.transform = currentTransform
    }
    onEnter()
  }

  return <section className={`welcome-voyage ${stage}`} aria-label="Welcome voyage">
    <div className="welcome-sky"><div className="welcome-sun" /><div className="cloud cloud-one" /><div className="cloud cloud-two" /></div>
    <div className="welcome-name" aria-hidden="true"><span>WELCOME TO</span><strong>DWEEP ONE</strong></div>
    <div className="distant-island" aria-hidden="true"><i /><i /><i /><span /></div>
    <div ref={vesselRef} className="arrival-vessel" onAnimationEnd={(event) => { if (stage === 'arriving' && ['ship-arrival', 'real-ship-arrival', 'direct-ship-arrival'].includes(event.animationName)) onArrived() }}><div className="ship-bob"><PassengerShip /><span className="ship-wake wake-one" /><span className="ship-wake wake-two" /></div></div>
    <div className="welcome-water" aria-hidden="true"><i /><i /><i /><i /></div>
    <div className="welcome-copy"><p><span /> YOUR JOURNEY STARTS HERE</p><h1>Everything you need,<br /><em>waiting on the island.</em></h1><button className={stage === 'arriving' ? 'discover-waiting' : ''} type="button" onClick={departWithoutReversing}><span>DISCOVER</span><i>→</i></button><small>{stage === 'arriving' ? 'Discover now or watch your ship arrive' : 'Welcome ashore · Saint Martin’s Island'}</small></div>
    <div className="welcome-corner"><span>20.6275° N · 92.3226° E</span><b>Bay of Bengal</b></div>
  </section>
}

function Hero({ loaded, setLoaded, setMenuOpen, menuOpen, onCategory }) {
  const bannerRef = useRef(null)
  useEffect(() => {
    const services = bannerRef.current.querySelector('.service-dock')
    const root = document.documentElement
    const updateClearance = () => {
      const { top, bottom, height } = services.getBoundingClientRect()
      const clearance = bottom > 0 && top < window.innerHeight
        ? Math.min(height, window.innerHeight - top)
        : 0
      root.style.setProperty('--service-clearance', `${clearance}px`)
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
    }
  }, [])
  const dock = primaryServiceIds.map((id) => categories.find((category) => category.id === id))
  return <section ref={bannerRef} className={`landing ${loaded ? 'is-loaded' : ''}`} id="home">
    <img className="scene-photo" {...heroSource} alt="Aerial view of Saint Martin's Island, Bangladesh at golden hour" onLoad={() => setLoaded(true)} /><div className="scene-grade" /><img className="scene-foreground" {...heroSource} alt="" aria-hidden="true" /><div className="scene-vignette" /><div className="grain" />
    <header className="topbar"><Mark /><nav className={menuOpen ? 'open' : ''} aria-label="Main navigation"><a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a><a href="#provider-network" onClick={() => setMenuOpen(false)}>For owners</a><a href="#travel-guidance" onClick={() => setMenuOpen(false)}>Travel notice <i /></a></nav><div className="nav-actions"><button className="language" type="button" aria-label="Switch to Bangla">বাং</button><button className="portal-button" type="button" onClick={() => document.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>How we serve <span>↗</span></button><button className="menu-button" type="button" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button></div></header>
    <section className="hero-copy"><p className="eyebrow hero-name"><span /> DWEEP ONE</p><h1>Your island,<br /><em>beautifully connected.</em></h1><p className="intro">Stay, move, eat, explore and care for Saint Martin—through one calm, trusted place.</p><button className="explore-button" type="button" onClick={() => document.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' })}><span>See how it works</span><i>↓</i></button></section>
    <aside className="island-note"><span className="coordinates">20.6275° N<br />92.3226° E</span><span className="rule" /><p><b>Bay of Bengal</b><small>Bangladesh's only coral island</small></p></aside>
    <section className="service-dock" aria-label="Featured island services"><div className="dock-label"><span>START HERE</span><small>Choose a service</small></div><div className="services">{dock.map((service) => <button key={service.id} type="button" onClick={() => onCategory(service.id)}><small>{service.number}</small><Icon name={service.icon} size={20} /><span><strong>{serviceNames[service.id]}</strong><em>{service.eyebrow.toLowerCase()}</em></span><b>↗</b></button>)}</div></section>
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
    <section className="home-process" id="how-it-works">
      <div className="home-section-heading"><div><p className="dash-kicker">HOW DWEEP ONE SERVES YOU</p><h2>One request.<br /><em>The right island owner.</em></h2></div><p>Choose what you need, share the essential details, and let a verified local provider respond. Each service keeps its own focused page, policies and availability.</p></div>
      <div className="process-cards"><article><span>01</span><Icon name="explore" size={34} /><h3>Choose a service</h3><p>Open Stay, Food & Drinks, Rides, Sea Experiences or Explore & Enjoy from the banner.</p></article><article><span>02</span><Icon name="notice" size={34} /><h3>Send one clear request</h3><p>Select an option and provide the date, group size and preferences the owner actually needs.</p></article><article><span>03</span><Icon name="essential" size={34} /><h3>Owner confirms</h3><p>The relevant local owner reviews availability, conditions and safety before confirming.</p></article></div>
    </section>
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
    <div className="service-page-hero"><div className="service-breadcrumb">ISLAND SERVICES / {serviceNames[active.id].toUpperCase()}</div><div className="service-page-title"><div><p>{active.eyebrow}</p><h1>{serviceNames[active.id]}</h1><span>{active.description}</span></div><div className="service-page-art"><Icon name={active.icon} size={112} /></div></div></div>
    <nav className="service-page-tabs" aria-label="Service pages">{primaryServiceIds.map((id) => { const category = categories.find((item) => item.id === id); return <button type="button" className={id === active.id ? 'active' : ''} key={id} onClick={() => onCategory(id)}><Icon name={category.icon} size={18} /><span>{serviceNames[id]}</span></button> })}</nav>
    <main className="service-options"><div className="service-options-heading"><div><p className="dash-kicker">AVAILABLE OPTIONS</p><h2>Choose what fits<br /><em>your island plan.</em></h2></div><p>These are presentation-stage service options. Live prices, owner availability and requests will be connected in the next functional phase.</p></div><div className="option-grid">{active.items.map((item, index) => <article className={`option-card ${item.image ? 'has-image' : ''}`} key={item.title}>{item.image && <img className="option-card-image" src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(event) => event.currentTarget.classList.add('load-failed')} />}<div className="option-icon"><Icon name={item.icon} size={29} /></div><div className="option-index">{String(index + 1).padStart(2, '0')}</div><h4>{item.title}</h4><p>{item.subtitle}</p><div className="option-foot"><span>{item.meta}</span><small>{item.status}</small></div><button type="button"><span>View service details</span> ↗</button></article>)}</div></main>
    <ProviderDirectory categoryId={active.id} />
    <section className="service-handoff"><div><p className="dash-kicker">HOW THIS SERVICE WORKS</p><h2>Simple for visitors.<br />Focused for owners.</h2></div><ol><li><b>01</b><span><strong>Browse</strong><small>Compare the right options</small></span></li><li><b>02</b><span><strong>Request</strong><small>Share dates and needs</small></span></li><li><b>03</b><span><strong>Review</strong><small>Owner checks availability</small></span></li><li><b>04</b><span><strong>Confirm</strong><small>Receive the final details</small></span></li></ol></section>
    <footer className="service-page-footer"><Mark /><button type="button" onClick={onBack}>Return to island banner ↑</button></footer>
  </section>
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [activeCategory, setActiveCategory] = useState('ride')
  const [currentPage, setCurrentPage] = useState('home')
  const [welcomeStage, setWelcomeStage] = useState('arriving')
  useEffect(() => { const timer = window.setTimeout(() => setLoaded(true), 160); return () => window.clearTimeout(timer) }, [])
  useEffect(() => {
    if (window.location.hash) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('welcome-locked', welcomeStage !== 'hidden')
    return () => document.body.classList.remove('welcome-locked')
  }, [welcomeStage])
  useEffect(() => {
    const handleHistory = () => setCurrentPage(window.location.hash.startsWith('#/service/') ? window.location.hash.split('/').pop() : 'home')
    window.addEventListener('hashchange', handleHistory)
    return () => window.removeEventListener('hashchange', handleHistory)
  }, [])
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
  return <main>
    {welcomeStage === 'hidden' && <EmergencyAlerts />}
    {welcomeStage !== 'hidden' && <WelcomeVoyage stage={welcomeStage} onArrived={() => setWelcomeStage('ready')} onEnter={enterIsland} />}{currentPage === 'home' ? <><Hero loaded={loaded} setLoaded={setLoaded} menuOpen={menuOpen} setMenuOpen={setMenuOpen} onCategory={openCategory} /><HomeSections onCategory={openCategory} onReplay={replayVoyage} /></> : <ServicePage categoryId={currentPage} onBack={returnHome} onCategory={openCategory} />}<div className={`loading-curtain ${loaded ? 'done' : ''}`} aria-hidden="true"><Mark /></div></main>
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
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </>
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
