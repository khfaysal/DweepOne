import { readdir, readFile, writeFile, rename } from 'node:fs/promises'
import { dirname, basename, extname, join, normalize, relative } from 'node:path'
import { digest, formatOf, storeImage, closeImages } from '../src/server/images.js'

const apply = process.argv.slice(2).includes('--apply')
if (process.argv.slice(2).some(arg => !['--apply', '--dry-run'].includes(arg)) ||
    (apply && process.argv.includes('--dry-run'))) throw new Error('Choose --dry-run or --apply')
const ignored = new Set(['node_modules', 'dist', 'coverage'])
async function walk(dir) {
  const paths = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ignored.has(entry.name)) continue
    const path = join(dir, entry.name)
    if (entry.isDirectory()) paths.push(...await walk(path))
    else if (entry.isFile()) paths.push(path)
  }
  return paths.map(path => path.split('\\').join('/')).sort()
}

const files = await walk('.')
const sources = new Map()
for (const path of files.filter(p => /^src\/client\/(src\/.*\.(jsx?|tsx?|css)|index\.html)$/i.test(p))) {
  sources.set(path, await readFile(path, 'utf8'))
}
function usage(path) {
  const references = []
  for (const [source, content] of sources) {
    const lines = content.split('\n')
    lines.forEach((line, i) => {
      for (const match of line.matchAll(/['"(]([^'"()\s]+\.(?:png|jpe?g|webp|avif|gif|svg|ico))['")]/gi)) {
        const ref = match[1]
        const target = ref.startsWith('/') ? join('src/client/public', ref.slice(1)) : join(dirname(source), ref)
        if (normalize(target).split('\\').join('/') === path) references.push(source + ':' + (i + 1))
      }
    })
  }
  return references
}

async function atomicJson(path, content) {
  const temp = path + '.' + process.pid + '.tmp'
  await writeFile(temp, JSON.stringify(content, null, 2) + '\n')
  await rename(temp, path)
}

const inventory = []
const seen = new Map()
const manifest = {}
try {
  for (const path of files.filter(p => /\.(png|jpe?g|webp|gif|svg|avif|ico)$/i.test(p))) {
    const bytes = await readFile(path)
    const hash = digest(bytes)
    const references = usage(path)
    const row = { path, references, bytes: bytes.length, sha256: hash, duplicateOf: seen.get(hash) || null }
    seen.set(hash, seen.get(hash) || path)
    inventory.push(row)
    // Only these static homepage slots currently consume the generated manifest.
    const slots = {
      'src/assets/saint-martin-hero.png': "Aerial view of Saint Martin's Island, Bangladesh at golden hour",
      'src/assets/passenger-ferry.png': '',
    }
    const slot = relative('src/client', path).split('\\').join('/')
    if (!Object.hasOwn(slots, slot) || !references.length) {
      row.status = references.length ? 'review integration' : 'unused'
      continue
    }
    try {
      formatOf(bytes)
      row.status = 'planned'
      if (!apply) continue
      const doc = await storeImage(bytes, { name: basename(path, extname(path)), category: 'homepage', altText: slots[slot] })
      if (doc.archived) throw new Error('archived')
      row.status = 'verifying'
      const original = await fetch(doc.url, { signal: AbortSignal.timeout(30000) })
      if (!original.ok || digest(Buffer.from(await original.arrayBuffer())) !== hash) throw new Error('verification failed')
      const url = doc.url.replace('/image/upload/', '/image/upload/f_auto,q_auto:good/')
      const delivered = await fetch(url, { signal: AbortSignal.timeout(30000) })
      if (!delivered.ok || !delivered.headers.get('content-type')?.startsWith('image/') ||
          !(await delivered.arrayBuffer()).byteLength) throw new Error('delivery failed')
      manifest[slot] = url
      row.status = 'verified'
    } catch {
      row.status = row.status === 'verifying' ? 'delivery verification failed' : 'validation or storage failed'
      process.exitCode = 1
    }
  }
  if (apply && !process.exitCode) await atomicJson('src/client/src/image-manifest.json', manifest)
  await atomicJson('migration-report.json', { mode: apply ? 'apply' : 'dry-run', inventory })
  console.table(inventory.map(({ path, status, bytes }) => ({ path, status, bytes })))
} finally {
  await closeImages()
}
