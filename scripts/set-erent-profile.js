import { collection, closeDatabase } from '../src/server/database.js'
const apply = process.argv.includes('--apply')
try {
  const registry = await collection('users')
  const matches = await registry.find({ role: 'vendor' }, { projection: { _id: 1, name: 1, vendorProfile: 1 } }).toArray()
  const candidates = []
  for (const identity of matches) {
    const vendors = await collection('vendors')
    const separate = await vendors.findOne({ _id: identity._id }, { projection: { name: 1, vendorProfile: 1 } })
    const record = separate || identity
    if (/faysal/i.test(record.name || '') || /^e[ -]?rent$/i.test(record.vendorProfile?.name || '')) candidates.push({ table: separate ? vendors : registry, id: identity._id, record })
  }
  if (candidates.length !== 1) throw new Error('Expected exactly one matching vendor; no changes made')
  const { table, id, record } = candidates[0]
  console.log(JSON.stringify({ accountName: record.name, businessName: record.vendorProfile?.name, currentType: record.vendorProfile?.businessType, proposedName: 'E-Rent', proposedType: 'riding', apply }))
  if (apply) {
    await table.updateOne({ _id: id, role: 'vendor' }, { $set: { 'vendorProfile.name': 'E-Rent', 'vendorProfile.businessType': 'riding', 'vendorProfile.category': 'other', 'vendorProfile.updatedAt': new Date() } })
    console.log('E-Rent profile updated.')
  }
} catch { console.error('Could not identify or update E-Rent profile safely.'); process.exitCode = 1 }
finally { await closeDatabase() }
