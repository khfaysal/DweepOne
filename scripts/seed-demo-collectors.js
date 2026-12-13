import { randomBytes } from 'node:crypto'
import { createUser } from '../src/server/auth.js'
import { findAccount, prepareAccounts } from '../src/server/account-storage.js'
import { closeDatabase, transaction } from '../src/server/database.js'
import { wasteCollectors } from '../src/server/wasteMap.js'

const names = ['Arif Hasan', 'Nusrat Jahan', 'Rafiq Islam', 'Sumaiya Akter', 'Tanvir Ahmed']
const collectors = names.map((name, index) => ({
  name: `${name} (Demo)`, email: `plasticloop.collector.${index + 1}@example.invalid`,
}))

try {
  if (process.argv.slice(2).some(arg => arg !== '--apply')) throw new Error('Use --apply to create the demo collectors.')
  if (!process.argv.includes('--apply')) {
    console.log('Preview only. Use --apply to create five fictional collector accounts:')
    for (const person of collectors) console.log(`${person.name}: ${person.email}`)
  } else {
    await prepareAccounts()
    const created = await transaction(async session => {
      let count = 0
      for (const person of collectors) {
        const existing = await findAccount({ email: person.email }, { session })
        if (existing) {
          if (existing.role !== 'super_admin' || existing.access !== 'collector' || existing.disabled || existing.name !== person.name) {
            throw new Error('A demo email is already in use by a different or suspended account; no accounts were changed.')
          }
          continue
        }
        // Unique, unretained passwords: these are assignment fixtures, not shared logins.
        await createUser({ ...person, password: randomBytes(24).toString('base64url') }, 'super_admin', { access: 'collector', session })
        count++
      }
      return count
    })
    const visible = await wasteCollectors({ role: 'super_admin', access: 'owner' })
    const verified = collectors.filter(person => visible.collectors.some(row => row.name === person.name))
    if (verified.length !== collectors.length) throw new Error('Accounts saved, but collector list verification failed.')
    console.log(`Created ${created} demo collectors; all five verified in the PlasticLoop assignment list.`)
    for (const person of collectors) console.log(person.name)
  }
} catch (error) {
  // Do not print database connection details or credentials.
  console.error(error.message?.startsWith('A demo email') || error.message?.startsWith('Accounts saved') || error.message?.startsWith('Use --apply')
    ? error.message : 'Could not seed demo collectors. Check database connectivity and configuration.')
  process.exitCode = 1
} finally {
  await closeDatabase()
}
