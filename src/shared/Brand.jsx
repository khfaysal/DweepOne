import { panelLink } from './links'
const pathMap = {
  edit: 'M16 3l5 5M4 16 16 4a2 2 0 0 1 4 4L8 20H4v-4ZM13 21h8',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'M5 12l4 4L19 6',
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

export function Icon({ name, size = 24 }) {
  return <svg className="line-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={pathMap[name] || pathMap.explore} /></svg>
}

export function Mark() {
  return <a className="brand" href={panelLink('client', '#home')} aria-label="Dweep One home"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 5C24 1 36 8 38 19c2 12-8 25-20 24C8 42 5 31 8 22c2-7 1-13 5-17Z" /><path d="M16 29c5-1 8 1 12-1 4-1 6-5 7-8M14 35c5-1 8 2 13 0" /></svg><span><strong>DWEEP ONE</strong><small>Saint Martin's Island</small></span></a>
}

