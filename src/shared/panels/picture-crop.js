export function cropArea(width, height, zoom = 1, horizontal = 50, vertical = 50) {
  if (!(width > 0 && height > 0) || ![width, height, zoom, horizontal, vertical].every(Number.isFinite)) throw new Error('Invalid image dimensions')
  const size = Math.min(width, height) / Math.max(1, Math.min(4, zoom))
  return { x: (width - size) * Math.max(0, Math.min(100, horizontal)) / 100,
    y: (height - size) * Math.max(0, Math.min(100, vertical)) / 100, size }
}
