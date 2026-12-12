import { useEffect, useState } from 'react'
import { Icon, Mark } from '../../shared/Brand'
import { request } from '../../shared/request'
import './travel-notices.css'

const dateLabel = value => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'Asia/Dhaka' }).format(new Date(value))

export function TravelNotices({ page = false }) {
  const [result, setResult] = useState({})
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let active = true
    async function load() {
      try { const data = await request('travel-notices'); if (active) setResult({ data }) }
      catch { if (active) setResult({ error: 'Travel notices are temporarily unavailable. Please try again.' }) }
    }
    load()
    const timer = window.setInterval(load, 60000)
    window.addEventListener('focus', load)
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', load) }
  }, [version])
  return <section className={`travel-notices ${page ? 'travel-notices-page' : ''}`} id="travel-guidance" aria-labelledby="travel-notices-title">
    {page && <header className="travel-notices-nav"><Mark/><a href="#home">← Back to island</a></header>}
    <div className="travel-notices-hero"><div><p className="travel-notices-kicker">THE ISLAND BULLETIN</p><h1 id="travel-notices-title">Travel with<br/><em>a little more clarity.</em></h1><p>Travel notices, island updates and essential information from the Dweep One team. Open to everyone, wherever your journey begins.</p><span className="travel-notices-access"><Icon name="island" size={18}/> Public updates · No sign-in needed</span></div><div className="travel-notices-emblem" aria-hidden="true"><Icon name="notice" size={76}/><span>BEFORE YOU GO</span></div></div>
    <div className="travel-notices-heading"><div><p className="travel-notices-kicker">TRAVEL NOTICE BOARD</p><h2>Latest island updates</h2></div><button type="button" onClick={() => { setResult({}); setVersion(n => n + 1) }}>Refresh notices ↻</button></div>
    {result.error ? <div className="travel-notices-empty" role="alert"><h3>We couldn’t load the notice board</h3><p>{result.error}</p></div> : !result.data ? <p className="travel-notices-empty" role="status">Loading travel notices…</p> : result.data.notices.length ? <div className="travel-notices-grid">{result.data.notices.map(notice => <article className={`travel-notice-card travel-notice-${notice.priority}`} key={notice._id}>
      <div className="travel-notice-meta"><span><Icon name="notice" size={16}/>{notice.priority}</span><time dateTime={notice.updatedAt}>Updated {dateLabel(notice.updatedAt)}</time></div><h3>{notice.title}</h3><p className="travel-notice-body">{notice.body}</p><footer><span>Source / issuer<strong>{notice.source}</strong></span>{notice.sourceUrl && <a href={notice.sourceUrl} target="_blank" rel="noopener noreferrer">View source ↗</a>}</footer>
    </article>)}</div> : <div className="travel-notices-empty"><Icon name="island" size={36}/><h3>No travel notices published yet</h3><p>New updates will appear here when the team publishes them. Check back before your trip.</p></div>}
    <p className="travel-notices-footnote">Check the date and source of each notice, and confirm current travel arrangements with your operator.</p>
  </section>
}
