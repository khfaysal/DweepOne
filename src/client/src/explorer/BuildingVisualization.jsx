import { useEffect, useRef, useState } from 'react'
import { createBuildingLayers } from './buildingLayers.js'
import { BUILDINGS } from './buildingConfig.js'

export default function BuildingVisualization({ viewer, Cesium, ionToken, geographicSources, geographyRevision, photorealisticActive = false }) {
  const controller = useRef(null)
  const [state, setState] = useState({ source: 'footprints', loading: true, modelsEnabled: false })
  const [selection, setSelection] = useState('')
  useEffect(() => {
    const layers = createBuildingLayers(viewer, Cesium, {
      ionToken, geographicSources, baseUrl: import.meta.env.BASE_URL, development: import.meta.env.DEV,
      onStatus: patch => setState(value => ({ ...value, ...patch })), onSelection: setSelection,
    })
    controller.current = layers
    void layers.setSource('footprints')
    return () => { layers.destroy(); controller.current = null }
  }, [viewer, Cesium, ionToken, geographicSources])
  useEffect(() => { controller.current?.updateVisibility() }, [geographyRevision])
  useEffect(() => { controller.current?.setSuppressed(photorealisticActive) }, [photorealisticActive])

  return <fieldset className="explorer-buildings">
    <legend>3D buildings &amp; landmarks</legend>
    <label htmlFor="building-source">Building source</label>
    <select id="building-source" value={state.source} onChange={event => controller.current?.setSource(event.target.value)}>
      <option value="off">Off · unload buildings</option>
      <option value="footprints">Local OSM footprints</option>
      <option value="osm" disabled={!ionToken}>Cesium OSM Buildings{!ionToken ? ' · token required' : ''}</option>
    </select>
    <p role="status">{state.loading ? 'Loading buildings…' : state.message}</p>
    <p>Shown in 3D within {BUILDINGS.far / 1000} km. Brown: estimated. Gray: unverified OSM height. Teal: verified height; footprint accuracy remains separate.</p>
    <p>Current snapshot has no verified heights. Unknown heights use an illustrative {BUILDINGS.defaultHeight} m extrusion. Cesium island coverage has not been verified.</p>
    <label><input type="checkbox" checked={state.modelsEnabled} onChange={event => controller.current?.setModels(event.target.checked)} />Available landmark models</label>
    {state.modelMessage && <p role="status">{state.modelMessage}</p>}
    {selection && <p className="explorer-building-selection" role="status">{selection}</p>}
  </fieldset>
}
