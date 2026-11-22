export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function endpoint(methods, handle) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Vary', 'Cookie')
    try {
      if (!methods.includes(req.method)) {
        res.setHeader('Allow', methods.join(', '))
        throw new HttpError(405, 'Method unavailable.')
      }
      if (req.method === 'POST') {
        if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
          throw new HttpError(415, 'Send a JSON request.')
        }
        // Browser writes must come from our own origin. Non-browser clients may omit Origin.
        const origin = req.headers.origin
        if (req.headers['sec-fetch-site'] === 'cross-site' ||
            (origin && !['https://' + req.headers.host, 'http://' + req.headers.host].includes(origin))) {
          throw new HttpError(403, 'Cross-origin request denied.')
        }
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
          throw new HttpError(400, 'Expected a JSON object.')
        }
      }
      await handle(req, res)
    } catch (error) {
      const known = error instanceof HttpError
      return res.status(known ? error.status : 503).json({ error: known ? error.message : 'Service temporarily unavailable.' })
    }
  }
}

export function textField(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new HttpError(400, 'Enter a valid ' + label + '.')
  }
  return value.trim()
}
