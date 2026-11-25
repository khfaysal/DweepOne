import { Mark } from '../../../shared/Brand'
import CesiumViewer from './CesiumViewer'
import { MAP_SOURCES } from './islandMapConfig'
import './explorer.css'

export default function IslandExplorer() {
  return <section className="island-explorer" aria-labelledby="island-explorer-title">
    <header className="island-explorer-header">
      <Mark />
      <div><span>DWEEP ONE / ISLAND EXPLORER</span><h1 id="island-explorer-title">Saint Martin's Island</h1></div>
      <a href="#/" className="island-explorer-back">← Back to island</a>
    </header>
    <div className="island-explorer-intro">
      <p>Explore the main island, Chera Dwip and surrounding Bay of Bengal waters. Drag to move, use the controls to change your view, and reset to see both islands again.</p>
      <span>SAINT MARTIN · BANGLADESH</span>
    </div>
    <CesiumViewer />
    <aside className="explorer-sources" aria-label="Map sources and limitations">
      <div><strong>About this map</strong><p>The camera area is based on the <a href={MAP_SOURCES.governmentMap} target="_blank" rel="noreferrer">Bangladesh government island map</a> and a <a href={MAP_SOURCES.shorelineStudy} target="_blank" rel="noreferrer">published shoreline study</a>. The coastline layer uses two mapped <a href={MAP_SOURCES.openStreetMap} target="_blank" rel="noreferrer">OpenStreetMap</a> island outlines. These are mapped shoreline shapes, not surveyed legal boundaries; Chera Dwip's separation changes with the tide.</p></div>
      <div><strong>Imagery and terrain</strong><p>The map identifies the active source above. <a href={MAP_SOURCES.cesiumAttribution} target="_blank" rel="noreferrer">Cesium ion aerial imagery</a> and World Terrain require a configured token. Without it, an <a href={MAP_SOURCES.openStreetMap} target="_blank" rel="noreferrer">attributed OpenStreetMap</a> map is used, with bundled overview imagery behind it. Terrain is not exaggerated; local elevation, coastlines and imagery dates may be approximate. Daylight on World Terrain is simulated at local noon, not live conditions. This is not a navigation chart or detailed 3D reconstruction.</p></div>
      <div className="explorer-source-wide"><strong>Geographic data status</strong><p>Local GeoJSON layers show available OSM roads, footpaths, building footprints, beaches and mapped facilities. The layer menu lists feature counts and lets you switch each category separately. Coastlines and paths were compared with satellite imagery at island scale; individual buildings and facilities were not independently verified. Some categories are sparse, and a mapped business or emergency facility may have changed. Do not use this map for emergency navigation.</p><p>The 3D building layer currently uses illustrative 3 m heights for 1,245 mapped footprints; these are not surveyed structures. Zoom closer to see them and click a building for its height basis. Cesium OSM Buildings coverage remains unverified. No approved landmark models are currently available in public views.</p></div>
    </aside>
  </section>
}
