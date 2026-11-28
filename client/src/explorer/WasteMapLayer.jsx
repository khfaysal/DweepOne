import { useEffect, useMemo, useRef, useState } from 'react'
import { canShowWasteDensity, filterWasteAreas, loadPublicWaste, WASTE_CATEGORIES, WASTE_STATUSES } from './wasteMapData.js'

export default function WasteMapLayer({ viewer, Cesium }) {
  const [enabled, setEnabled] = useState(false)
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [density, setDensity] = useState(false)
  const [data, setData] = useState({ status: 'idle', areas: [], densityEligible: false })
  const sourceRef = useRef(null)
  const filtered = useMemo(() => filterWasteAreas(data.areas, category, status), [data.areas, category, status])
  const densityAllowed = canShowWasteDensity(data, filtered)

  useEffect(() => {
    if (!enabled) return
    const abort = new AbortController()
    setData(value => ({ ...value, status: 'loading' }))
    loadPublicWaste({ signal: abort.signal }).then(result => {
      if (!abort.signal.aborted) setData({ ...result, status: 'ready' })
    }).catch(() => { if (!abort.signal.aborted) setData({ status: 'error', areas: [], densityEligible: false }) })
    return () => abort.abort()
  }, [enabled])

  useEffect(() => {
    if (!enabled || !viewer || !Cesium || viewer.isDestroyed()) return
    const source = new Cesium.CustomDataSource('Generalized PlasticLoop areas')
    sourceRef.current = source
    let removed = false
    void viewer.dataSources.add(source).then(() => {
      if (removed && !viewer.isDestroyed()) viewer.dataSources.remove(source, true)
    }).catch(() => { if (!removed) setData({ status: 'error', areas: [], densityEligible: false }) })
    return () => {
      removed = true
      sourceRef.current = null
      if (!viewer.isDestroyed()) viewer.dataSources.remove(source, true)
    }
  }, [enabled, viewer, Cesium])

  useEffect(() => {
    const source = sourceRef.current
    if (!source || !viewer || viewer.isDestroyed() || !Cesium) return
    source.entities.removeAll()
    if (data.status !== 'ready') return
    for (const area of filtered) {
      const position = Cesium.Cartesian3.fromDegrees(area.coordinates.longitude, area.coordinates.latitude)
      source.entities.add({ id: area.id, name: `${area.count} ${area.category} reports · ${area.status}`, position,
        point: { pixelSize: 12 + Math.min(area.count, 20), color: Cesium.Color.fromCssColorString('#edb665'),
          outlineColor: Cesium.Color.fromCssColorString('#173e3e'), outlineWidth: 2,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND },
        label: { text: String(area.count), font: '600 12px sans-serif', fillColor: Cesium.Color.WHITE,
          pixelOffset: new Cesium.Cartesian2(0, -26), disableDepthTestDistance: Number.POSITIVE_INFINITY },
        ...(density && densityAllowed ? { ellipse: { semiMajorAxis: 500, semiMinorAxis: 500,
          material: Cesium.Color.fromCssColorString('#edb665').withAlpha(0.18),
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND } } : {}),
      })
    }
    viewer.scene.requestRender()
  }, [filtered, data.status, densityAllowed, density, viewer, Cesium])

  return <fieldset className="explorer-waste-controls"><legend>PlasticLoop waste areas</legend>
    <label><input type="checkbox" checked={enabled} onChange={event => setEnabled(event.target.checked)} />Show approved generalized areas</label>
    {enabled && <>
      <label>Waste category<select value={category} onChange={event => setCategory(event.target.value)}><option value="all">All categories</option>{WASTE_CATEGORIES.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
      <label>Report status<select value={status} onChange={event => setStatus(event.target.value)}><option value="all">Approved and completed</option>{WASTE_STATUSES.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
      <label><input type="checkbox" checked={density && densityAllowed} disabled={!densityAllowed} onChange={event => setDensity(event.target.checked)} />Density view {densityAllowed ? '' : '(requires sufficient approved data)'}</label>
      {data.status === 'loading' && <p role="status">Loading approved waste areas…</p>}
      {data.status === 'error' && <p role="alert">Waste reports are unavailable. The reporting and tracking workflow is pending.</p>}
      {data.status === 'ready' && <p role="status">{filtered.length} generalized areas. Each represents at least three consented, approved reports; markers never show an exact report location.</p>}
    </>}
    <p><a href="#/service/essential">PlasticLoop information</a> · Report submission and tracking are not available yet.</p>
  </fieldset>
}
