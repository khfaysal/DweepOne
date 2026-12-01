function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value
}

export function reviewedSnapshots(manifest) {
  if (manifest?.version !== 1 || !Array.isArray(manifest.snapshots)) throw new Error('Invalid historical manifest')
  const snapshots = manifest.snapshots.filter(item => item.review?.status === 'approved')
  if (snapshots.length < 3) return { status: 'pending', snapshots: [], reason: 'Three reviewed, aligned historical snapshots are required.' }
  const first = snapshots[0]
  const bounds = JSON.stringify(first.bounds)
  const ids = new Set()
  for (const item of snapshots) {
    let source
    try { source = new URL(item.source?.url) } catch { throw new Error('Historical source URL is invalid') }
    if (typeof item.id !== 'string' || !item.id || ids.has(item.id) || !validDate(item.acquiredAt) ||
        !Number.isFinite(item.resolutionMetres) || item.resolutionMetres <= 0 ||
        !item.source?.name || source.protocol !== 'https:' || !item.license || !item.limitations ||
        !validDate(item.review?.reviewedAt) || !item.review?.reviewer ||
        item.crs !== 'EPSG:4326' || item.aligned !== true || JSON.stringify(item.bounds) !== bounds ||
        item.width !== first.width || item.height !== first.height ||
        !Number.isSafeInteger(item.width) || !Number.isSafeInteger(item.height) || item.width < 1 || item.height < 1 ||
        !/^history\/[a-zA-Z0-9/_-]+\.(png|webp|jpg)$/.test(item.image)) {
      throw new Error('Historical snapshots need reviewed sources, identical bounds and dimensions, and dated image assets')
    }
    ids.add(item.id)
  }
  const b = first.bounds
  if (!b || ![b.west, b.south, b.east, b.north].every(Number.isFinite) ||
      b.west >= b.east || b.south >= b.north || b.west < 92.30 || b.east > 92.35 || b.south < 20.56 || b.north > 20.65) {
    throw new Error('Historical alignment bounds are outside the island review area')
  }
  return { status: 'ready', snapshots: [...snapshots].sort((a, b) => a.acquiredAt.localeCompare(b.acquiredAt)) }
}

export async function loadHistoricalComparison({ baseUrl = '/', signal, fetcher = fetch } = {}) {
  const response = await fetcher(`${baseUrl}history/manifest.json`, { signal })
  if (!response.ok) throw new Error('Historical manifest unavailable')
  return reviewedSnapshots(await response.json())
}
