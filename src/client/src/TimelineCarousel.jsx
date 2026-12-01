import { useCallback, useEffect, useState } from 'react'
import { Icon } from '../../shared/Brand'
import { request } from '../../shared/request'

const AUTO_ADVANCE_MS = 4500

export function TimelineCarousel() {
  const [photos, setPhotos] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovering, setHovering] = useState(false)

  const loadPhotos = useCallback(() => {
    setStatus('loading')
    setError('')
    return request('timeline')
      .then(data => {
        setPhotos(Array.isArray(data.photos) ? data.photos : [])
        setIndex(0)
        setStatus('ready')
      })
      .catch(err => {
        setError(err.message || 'Could not load timeline photographs.')
        setStatus('error')
      })
  }, [])

  useEffect(() => {
    loadPhotos()
  }, [loadPhotos])

  useEffect(() => {
    if (photos.length < 2 || paused || hovering) return undefined
    const timer = window.setInterval(() => {
      setIndex(current => (current + 1) % photos.length)
    }, AUTO_ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [photos.length, paused, hovering])

  const activeIndex = photos.length ? index % photos.length : 0
  const active = photos[activeIndex] || null
  const step = delta => setIndex(current => (current + delta + photos.length) % photos.length)

  return (
    <section className="timeline-section" id="island-timeline" aria-labelledby="timeline-heading">
      <div className="home-section-heading timeline-heading">
        <div>
          <p className="dash-kicker">SAINT MARTIN OVER TIME</p>
          <h2 id="timeline-heading">How the island<br /><em>has changed.</em></h2>
        </div>
        <p>From quiet coral shores in 1999 to busier seasons in recent years, explore photographs curated by the island admin team showing how Saint Martin has evolved.</p>
      </div>

      {status === 'error' ? (
        <div className="timeline-empty" role="alert">
          <Icon name="camera" size={38} />
          <div>
            <h3>Timeline photographs are temporarily unavailable</h3>
            <p>{error}</p>
          </div>
          <button type="button" onClick={loadPhotos}>Try again</button>
        </div>
      ) : status === 'loading' ? (
        <div className="timeline-empty" role="status">
          <Icon name="camera" size={38} />
          <div>
            <h3>Loading Saint Martin timeline…</h3>
            <p>Checking photographs shared by the Super Admin panel.</p>
          </div>
        </div>
      ) : !photos.length ? (
        <div className="timeline-empty">
          <Icon name="camera" size={38} />
          <div>
            <h3>Timeline photographs coming soon</h3>
            <p>Once administrators upload dated photographs of Saint Martin (such as 1999 and later years) in the Super Admin panel, they will cycle automatically here.</p>
          </div>
        </div>
      ) : (
        <div
          className="timeline-carousel"
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setHovering(true)}
          onBlur={() => setHovering(false)}
        >
          <div className="timeline-stage" aria-roledescription="carousel" aria-label="Saint Martin over time">
            {photos.map((photo, slideIndex) => (
              <figure
                key={photo._id}
                className={`timeline-slide ${slideIndex === activeIndex ? 'is-active' : ''}`}
                aria-hidden={slideIndex !== activeIndex}
              >
                <img src={photo.url} alt={`${photo.year} — ${photo.title}`} loading={slideIndex === 0 ? 'eager' : 'lazy'} />
              </figure>
            ))}

            <div className="timeline-scrim" />
            <div className="timeline-overlay">
              <div className="timeline-meta">
                <span className="timeline-year">{active.year}</span>
                <span className="timeline-counter">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
                </span>
              </div>
              <h3>{active.title}</h3>
              {active.caption && <p>{active.caption}</p>}
            </div>

            {photos.length > 1 && (
              <div className="timeline-arrows">
                <button type="button" aria-label="Previous photograph" onClick={() => step(-1)}>←</button>
                <button type="button" aria-label="Next photograph" onClick={() => step(1)}>→</button>
              </div>
            )}
          </div>

          {photos.length > 1 && (
            <div className="timeline-controls">
              <div className="timeline-years" role="tablist" aria-label="Select year">
                {photos.map((photo, slideIndex) => (
                  <button
                    key={photo._id}
                    type="button"
                    role="tab"
                    aria-selected={slideIndex === activeIndex}
                    className={slideIndex === activeIndex ? 'active' : ''}
                    onClick={() => setIndex(slideIndex)}
                  >
                    <strong>{photo.year}</strong>
                    <span>{photo.title}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="timeline-play-toggle"
                onClick={() => setPaused(value => !value)}
              >
                {paused ? 'Resume auto-play' : 'Pause auto-play'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
