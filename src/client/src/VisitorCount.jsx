import { useVisitorCount } from './useVisitorCount'
import './visitor-count.css'

export function VisitorCountSummary({ data, status }) {
  const ready = status === 'ready'
  return <div className="visitor-count-summary" role="status">
    <strong>{ready ? data.count.toLocaleString('en-BD') : '—'}</strong>
    <div>
      <p>{!ready ? status === 'loading' ? 'Loading visitor count…' : 'Visitor count unavailable'
        : data.count === 0 ? 'No arrivals recorded yet.'
        : data.acceptingScans ? `${data.count === 1 ? 'visitor is' : 'visitors are'} coming to Saint Martin today.`
        : `${data.count === 1 ? 'visitor recorded' : 'visitors recorded'} for this travel day.`}</p>
      <small>{ready ? `Based on arrival QR scans · Day starting ${data.date}` : 'The count updates automatically.'}</small>
    </div>
  </div>
}

export default function VisitorCount() {
  const { visitorData, visitorStatus } = useVisitorCount()
  const ready = visitorStatus === 'ready'
  return <a className="hero-visitor-count" href="#/service/transfer" aria-label="View visitor arrivals and scan QR">
    <span className="visitor-walkers" aria-hidden="true">
      {[0, 1, 2].map(index => <span className="visitor-walker" key={index} style={{ '--walker-index': index }}><svg viewBox="0 0 36 48" fill="none" aria-hidden="true">
        <ellipse cx="18" cy="46" rx="10" ry="1.5" fill="currentColor" opacity=".3" />
        <g className="visitor-body" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path className="visitor-leg visitor-limb-back" d="M17 28l-3 9 1 6h4" strokeWidth="3.5" opacity=".65" />
          <path className="visitor-arm visitor-limb-back" d="M18 17l-4 7-4 2" strokeWidth="3" opacity=".65" />
          <rect x="9" y="14" width="7" height="13" rx="3" fill="currentColor" stroke="none" opacity=".8" />
          <path d="M19 15l-2 13" strokeWidth="7" />
          <circle cx="20" cy="7" r="4" fill="currentColor" stroke="none" />
          <path d="M18 11l1 4" strokeWidth="3" />
          <path className="visitor-leg" d="M17 28l-3 9 1 6h4" strokeWidth="3.5" />
          <path className="visitor-arm" d="M18 17l-4 7-4 2" strokeWidth="3" />
        </g>
      </svg></span>)}
    </span>
    <small className="hero-visitor-label">VISITOR ARRIVALS</small>
    <strong className="hero-visitor-total" role="status">{!ready
      ? visitorStatus === 'loading' ? 'Loading…' : 'Count unavailable'
      : `${visitorData.count.toLocaleString('en-BD')} ${visitorData.count === 1 ? 'visitor' : 'visitors'} ${visitorData.acceptingScans ? 'arriving' : 'recorded'}`}</strong>
    <span className="hero-visitor-link">View arrivals</span>
  </a>
}
