import { panelLink } from './links'
import { ICON_PATHS as pathMap } from './iconPaths'

export function Icon({ name, size = 24 }) {
  return <svg className="line-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={pathMap[name] || pathMap.explore} /></svg>
}

export function Mark() {
  return <a className="brand" href={panelLink('client', '#home')} aria-label="Dweep One home"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 5C24 1 36 8 38 19c2 12-8 25-20 24C8 42 5 31 8 22c2-7 1-13 5-17Z" /><path d="M16 29c5-1 8 1 12-1 4-1 6-5 7-8M14 35c5-1 8 2 13 0" /></svg><span><strong>DWEEP ONE</strong><small>Saint Martin's Island</small></span></a>
}

