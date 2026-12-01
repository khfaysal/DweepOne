// A logarithmic descent keeps the island approach visible across vast distances.
const START_HEIGHT = 384_400_000
const END_HEIGHT = 8_000
const DURATION_MS = 12_000

export function arrivalHeight(progress) {
  const t = Math.max(0, Math.min(1, progress))
  const eased = t * t * (3 - 2 * t)
  return Math.exp(Math.log(START_HEIGHT) * (1 - eased) + Math.log(END_HEIGHT) * eased)
}

export function startArrivalFlight(viewer, Cesium, { reducedMotion = false, onComplete = () => {} } = {}) {
  let frame
  let finished = false
  let startedAt
  const controller = viewer.scene.screenSpaceCameraController
  const previousInputs = controller.enableInputs
  const setHeight = height => {
    viewer.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(92.3226, 20.6275, height),
      orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
    })
    viewer.scene.requestRender()
  }
  const finish = (arrive = true) => {
    if (finished) return
    finished = true
    cancelAnimationFrame(frame)
    if (!viewer.isDestroyed()) {
      if (arrive) setHeight(END_HEIGHT)
      controller.enableInputs = previousInputs
    }
    if (arrive) onComplete()
  }
  const tick = now => {
    if (finished || viewer.isDestroyed()) return
    startedAt ??= now
    const progress = (now - startedAt) / DURATION_MS
    if (progress >= 1) return finish()
    setHeight(arrivalHeight(progress))
    frame = requestAnimationFrame(tick)
  }
  if (reducedMotion) finish()
  else {
    controller.enableInputs = false
    setHeight(START_HEIGHT)
    frame = requestAnimationFrame(tick)
  }
  return { skip: () => finish(), dispose: () => finish(false) }
}
