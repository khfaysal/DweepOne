// Cesium can reject with RequestErrorEvent, Error, or a plain response object.
// Never include request URLs: ion URLs can contain browser-visible credentials.
export function describeProviderError(error) {
  const response = error?.response ?? error?.error?.response
  let body = response
  if (typeof response === 'string') {
    try { body = JSON.parse(response) } catch { body = null }
  }
  const status = error?.statusCode ?? error?.error?.statusCode ?? body?.statusCode
  const code = body?.code ?? error?.code ?? error?.error?.code
  const parts = []
  if (Number.isInteger(status)) parts.push(`HTTP ${status}`)
  if (typeof code === 'string' && /^[A-Z][A-Z0-9_]{1,60}$/.test(code)) parts.push(code)
  if (parts.length) return parts.join(' · ')
  const message = typeof error?.message === 'string' ? error.message : typeof error === 'string' ? error : ''
  if (message && !/https?:\/\/|(?:access_token|key)=/i.test(message)) return message.slice(0, 160)
  return 'Unknown provider error (see network status)'
}
