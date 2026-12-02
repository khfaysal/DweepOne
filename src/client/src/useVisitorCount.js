import { useCallback, useEffect, useRef, useState } from 'react'
import { request } from '../../shared/request'

export function useVisitorCount() {
  const [visitorData, setVisitorData] = useState({ count: 0, date: '' })
  const [visitorStatus, setVisitorStatus] = useState('loading')
  const [visitorError, setVisitorError] = useState('')
  const revision = useRef(0)
  const acceptVisitorData = useCallback(data => {
    revision.current++
    setVisitorData(data)
    setVisitorStatus('ready')
    setVisitorError('')
  }, [])

  const loadVisitorCount = useCallback(async () => {
    const current = ++revision.current
    try {
      const data = await request('sea-route-visitors')
      if (current !== revision.current) return
      acceptVisitorData(data)
    } catch {
      if (current !== revision.current) return
      setVisitorStatus('error')
      setVisitorError('Visitor count is temporarily unavailable. We’ll try again automatically.')
    }
  }, [acceptVisitorData])

  useEffect(() => {
    loadVisitorCount()
    const interval = window.setInterval(loadVisitorCount, 30_000)
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') loadVisitorCount()
    }
    document.addEventListener('visibilitychange', refreshOnReturn)
    return () => {
      revision.current++
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', refreshOnReturn)
    }
  }, [loadVisitorCount])

  useEffect(() => {
    if (!visitorData.nextUpdateAt) return
    const timer = window.setTimeout(loadVisitorCount, Math.max(1000, Date.parse(visitorData.nextUpdateAt) - Date.now()))
    return () => window.clearTimeout(timer)
  }, [visitorData.nextUpdateAt, loadVisitorCount])

  return { visitorData, visitorStatus, visitorError, acceptVisitorData, setVisitorStatus, setVisitorError }
}
