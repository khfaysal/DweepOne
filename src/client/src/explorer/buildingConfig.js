// Heights and distances are metres. Local estimates are deliberately conservative.
export const BUILDINGS = Object.freeze({
  defaultHeight: 3,
  metresPerLevel: 3,
  maxHeight: 150,
  maxFeatures: 2500,
  near: 0,
  far: 7000,
  maximumScreenSpaceError: 24,
  cacheBytes: 48 * 1024 * 1024,
  colors: { estimated: '#b99a68', tagged: '#aebdc5', verified: '#71b5b0' },
})
