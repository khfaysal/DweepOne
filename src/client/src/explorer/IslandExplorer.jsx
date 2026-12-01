import { Mark } from '../../../shared/Brand'
import CesiumViewer from './CesiumViewer'
import './explorer.css'

export default function IslandExplorer() {
  return <section className="island-explorer" aria-labelledby="island-explorer-title">
    <header className="island-explorer-header">
      <Mark />
      <div><span>DWEEP ONE / ISLAND EXPLORER</span><h1 id="island-explorer-title">Explore Saint Martin in 3D</h1></div>
      <a href="#/" className="island-explorer-back">← Back to island</a>
    </header>
    <div className="island-explorer-intro">
      <p>Travel from space to Saint Martin, then move, zoom and tilt the map to explore the island.</p>
      <span>SPACE TO SAINT MARTIN</span>
    </div>
    <CesiumViewer />
  </section>
}
