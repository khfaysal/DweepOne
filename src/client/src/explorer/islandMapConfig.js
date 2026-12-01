// WGS84 degrees. These are camera/view extents, not a surveyed shoreline polygon.
// The framing rectangle pads the island area shown in the Bangladesh Ministry of
// Environment's Strategic Master Plan maps and the published shoreline study.
// Ministry map: https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-moef/2024/12/c872f439de054c2c871e50825786e0d7.pdf
// Study extent: https://www.sciencedirect.com/science/article/pii/S2352938523000253
export const ISLAND_MAP = Object.freeze({
  frame: { west: 92.298, south: 20.561, east: 92.352, north: 20.654 },
  navigation: { west: 92.20, south: 20.47, east: 92.47, north: 20.77 },
  mainIsland: { longitude: 92.3219, latitude: 20.6284 },
  cheraDwip: { longitude: 92.3374, latitude: 20.5810 },
  initialPitchDegrees: -65,
  minZoomMeters: 120,
  maxZoomMeters: 60_000,
})

export const MAP_SOURCES = Object.freeze({
  governmentMap: 'https://objectstorage.ap-dcc-gazipur-1.oraclecloud15.com/n/axvjbnqprylg/b/V2Ministry/o/office-moef/2024/12/c872f439de054c2c871e50825786e0d7.pdf',
  shorelineStudy: 'https://www.sciencedirect.com/science/article/pii/S2352938523000253',
  cheraLocation: 'https://mapcarta.com/N6344015891',
  mainLocation: 'https://mapcarta.com/Saint_Martins_Island',
  openStreetMap: 'https://www.openstreetmap.org/copyright',
  cesiumAttribution: 'https://cesium.com/learn/ion/content-usage-and-attribution-guide/',
})

export function centerOfIslandFrame() {
  const { west, south, east, north } = ISLAND_MAP.frame
  return { longitude: (west + east) / 2, latitude: (south + north) / 2 }
}
