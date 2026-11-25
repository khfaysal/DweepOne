import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

test('dry run inventories references and duplicate bytes without changing the manifest', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'island-inventory-'))
  try {
    await mkdir(join(cwd, 'src/client/src/assets'), { recursive: true })
    const bytes = Buffer.from('89504e470d0a1a0a', 'hex')
    for (const name of ['saint-martin-hero', 'unused']) {
      await writeFile(join(cwd, 'src/client/src/assets', name + '.png'), bytes)
    }
    await writeFile(join(cwd, 'src/client/src/main.jsx'), "import hero from './assets/saint-martin-hero.png'")
    const manifest = join(cwd, 'src/client/src/image-manifest.json')
    await writeFile(manifest, '{}')
    execFileSync(process.execPath, [fileURLToPath(new URL('../scripts/migrate-images.js', import.meta.url)), '--dry-run'], { cwd })
    const { mode, inventory } = JSON.parse(await readFile(join(cwd, 'migration-report.json')))
    assert.equal(mode, 'dry-run')
    assert.deepEqual(inventory.map(row => row.status), ['planned', 'unused'])
    assert.deepEqual(inventory[0].references, ['src/client/src/main.jsx:1'])
    assert.equal(inventory[1].duplicateOf, inventory[0].path)
    assert.equal(await readFile(manifest, 'utf8'), '{}')
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
})
