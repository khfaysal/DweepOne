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
      <p>Move, zoom and tilt the globe to look around. This first version uses a bundled world overview. Detailed island places and models will be added in later phases.</p>
      <span>3D GLOBE · BASIC VIEW</span>
    </div>
    <CesiumViewer />
  </section>
}
