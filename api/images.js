import { timingSafeEqual } from 'node:crypto'
import { images, storeImage, metadata, InputError, digest, maxBytes } from '../server/images.js'

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  try {
    const { method } = req
    if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(method)) {
      res.setHeader('Allow', 'GET, POST, PATCH, DELETE')
      return res.status(405).end()
    }
    if (method !== 'GET') {
      const token = process.env.IMAGE_ADMIN_TOKEN
      if (!token || !timingSafeEqual(Buffer.from(digest(req.headers.authorization || '')), Buffer.from(digest('Bearer ' + token)))) {
        return res.status(401).json({ error: 'Admin token required' })
      }
    }
    const { id, after } = req.query
    for (const key of [id, after]) {
      if (key !== undefined && (typeof key !== 'string' || !/^[a-f0-9]{64}$/.test(key))) throw new InputError('Invalid image ID')
    }
    if (method === 'GET' && !id) {
      const filter = { archived: false }
      if (after) filter._id = { $gt: after }
      const rows = await (await images()).find(filter).sort({ _id: 1 }).limit(100).toArray()
      return res.status(200).json(rows)
    }
    if (method === 'POST' || method === 'PATCH') {
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return res.status(415).end()
      if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) throw new InputError('Expected JSON object')
    }
    if (method === 'POST') {
      const { data } = req.body
      if (typeof data !== 'string' || !data.length || data.length > Math.ceil(maxBytes / 3) * 4) throw new InputError('Invalid image size')
      const bytes = Buffer.from(data, 'base64')
      if (bytes.toString('base64') !== data) throw new InputError('Invalid base64')
      const doc = await storeImage(bytes, req.body)
      if (doc.archived) return res.status(409).json({ error: 'Image is archived' })
      return res.status(200).json(doc)
    }
    if (!id) throw new InputError('Image ID required')
    const filter = { _id: id, archived: false }
    let doc
    if (method === 'GET') doc = await (await images()).findOne(filter)
    else {
      const changes = method === 'DELETE' ? { archived: true } : metadata(req.body, true)
      doc = await (await images()).findOneAndUpdate(filter, { $set: { ...changes, updatedAt: new Date() } }, { returnDocument: 'after' })
    }
    if (!doc) return res.status(404).json({ error: 'Image not found' })
    return method === 'DELETE' ? res.status(204).end() : res.status(200).json(doc)
  } catch (error) {
    if (error instanceof InputError) return res.status(400).json({ error: error.message })
    return res.status(503).json({ error: 'Image service unavailable' })
  }
}
