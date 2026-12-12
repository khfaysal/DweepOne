// Upload only the generated hero video. Credentials stay in the local environment.
import { v2 as cloudinary } from 'cloudinary'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const file = process.argv[2]
if (!file) throw new Error('Usage: node --env-file=.env.local scripts/upload-hero-video.mjs /tmp/hero.mp4')
for (const key of ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
  if (!process.env[key]) throw new Error('Missing storage configuration: ' + key)
}
cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true })
try {
  const bytes = await readFile(file)
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 20)
  const publicId = 'dweep/hero/saint-martin-motion-' + hash
  const uploaded = await cloudinary.uploader.upload(file, {
    resource_type: 'video', public_id: publicId, overwrite: false,
    asset_folder: 'dweep/hero', display_name: 'Saint Martin hero cinemagraph',
    eager: [{ width: 960, crop: 'scale', quality: 'auto:good', format: 'mp4', video_codec: 'h264' }],
    eager_async: false,
  })
  const desktop = uploaded.secure_url
  const mobile = uploaded.eager?.[0]?.secure_url
  if (!desktop?.startsWith('https://res.cloudinary.com/') || !mobile?.startsWith('https://res.cloudinary.com/')) throw new Error('Invalid delivery URLs')
  const deliveries = []
  for (const url of [desktop, mobile]) {
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
    if (!response.ok || !response.headers.get('content-type')?.startsWith('video/')) throw new Error('Video delivery failed')
    const delivered = Buffer.from(await response.arrayBuffer())
    if (!delivered.includes(Buffer.from('ftyp')) || !delivered.includes(Buffer.from('moov'))) throw new Error('Invalid MP4 delivery')
    deliveries.push(delivered.length)
  }
  const manifest = { desktop, mobile, publicId, width: uploaded.width, height: uploaded.height, duration: uploaded.duration, bytes: deliveries[0], mobileBytes: deliveries[1], kind: 'cinemagraph', source: 'Existing saint-martin-hero.png; procedural water and canopy motion, not filmed footage.' }
  await writeFile(new URL('../src/client/src/hero-video.json', import.meta.url), JSON.stringify(manifest, null, 2) + '\n')
  console.log(JSON.stringify(manifest, null, 2))
} catch (error) {
  // Provider errors can contain signed requests; do not log raw errors.
  console.error('Hero video upload/verification failed.', { status: error.http_code || error.error?.http_code || 'unavailable' })
  process.exitCode = 1
}
