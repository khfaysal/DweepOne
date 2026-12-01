import { v2 as cloudinary } from 'cloudinary'
import { accountCollections, migrateLegacyAccount, prepareAccounts } from '../src/server/account-storage.js'
import { collection, closeDatabase } from '../src/server/database.js'
import { mediaFolder } from '../src/server/media-folders.js'

const apply = process.argv.includes('--apply')
if (process.argv.slice(2).some(arg => !['--apply', '--dry-run'].includes(arg)) || (apply && process.argv.includes('--dry-run'))) throw new Error('Choose --apply or --dry-run')
try {
  // Dry runs do not create collections or indexes, and never print account data or secrets.
  const registry = await collection('users')
  const totals = {}
  for (const [role, name] of Object.entries(accountCollections)) {
    totals[name] = await registry.countDocuments({ role, passwordHash: { $exists: true } })
  }
  console.log(JSON.stringify({ mode: apply ? 'apply' : 'dry-run', accountsToMigrate: totals }))
  if (apply) {
    await prepareAccounts()
    for await (const identity of registry.find({ passwordHash: { $exists: true } }, { projection: { _id: 1 } })) {
      await migrateLegacyAccount(identity._id)
    }
    console.log('Account migration complete. IDs, password hashes and session references preserved.')
  }
  const missing = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].filter(key => !process.env[key])
  if (missing.length) {
    console.log('Cloudinary organization not performed: missing ' + missing.join(', '))
    process.exitCode = 1
  } else {
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true })
    const folders = ['dweep/vendors/profiles', 'dweep/super-admins/profiles', 'dweep/clients/profiles', 'dweep/vendors/services']
    const assets = new Map()
    function add(photo, folder) {
      if (!photo?.cloudinaryPublicId) return
      const previous = assets.get(photo.cloudinaryPublicId)
      if (previous && previous !== folder) throw new Error('Conflicting image ownership; no asset moved')
      assets.set(photo.cloudinaryPublicId, folder)
    }
    for (const [role, name] of Object.entries(accountCollections)) {
      for (const table of [registry, await collection(name)]) {
        for await (const record of table.find({ role }, { projection: { _id: 1, vendorProfile: 1, photo: 1 } })) {
          add(record.vendorProfile?.photo || record.photo, mediaFolder(role, 'profiles', record._id.toString()))
        }
      }
    }
    const businessTable = await collection('businesses')
    const inventory = await collection('inventory')
    for await (const business of businessTable.find({}, { projection: { _id: 1, ownerId: 1, photo: 1, vendorProfile: 1 } })) {
      const folder = mediaFolder('vendor', 'services', business.ownerId.toString(), business._id.toString())
      add(business.photo, folder)
      add(business.vendorProfile?.photo, mediaFolder('vendor', 'profiles', business.ownerId.toString()))
      for await (const item of inventory.find({ businessId: business._id }, { projection: { photo: 1 } })) add(item.photo, folder)
    }
    console.log(JSON.stringify({ cloudinaryFolders: folders, referencedAssets: assets.size }))
    if (apply) {
      for (const folder of folders) await cloudinary.api.create_folder(folder)
      for (const [publicId, asset_folder] of assets) {
        const current = await cloudinary.api.resource(publicId)
        if (current.asset_folder === asset_folder) continue
        if (current.asset_folder === undefined) throw new Error('Dynamic Cloudinary folders required; existing URLs were not changed')
        const updated = await cloudinary.api.update(publicId, { asset_folder })
        if (updated.asset_folder !== asset_folder) throw new Error('Cloudinary folder update was not confirmed')
      }
      console.log('Cloudinary folders organized; existing public IDs and stored URLs unchanged.')
    }
  }
} catch (error) {
  // Driver and service messages can include connection details. Report no account or credential data.
  console.error('Storage organization failed. Check database/network access, Cloudinary configuration, or migration conflicts. Completed records are safe to rerun.')
  process.exitCode = 1
} finally { await closeDatabase() }
