import { collection, closeDatabase } from '../src/server/database.js'
import { authenticate, limitAttempts } from '../src/server/auth.js'
import { findAccount } from '../src/server/account-storage.js'
try {
  const probeEmail = 'diagnostic-' + Date.now() + '@example.invalid'
  let startedProbe = Date.now()
  await limitAttempts({ headers: {}, socket: { remoteAddress: 'diagnostic' } }, 'login', probeEmail)
  console.log(JSON.stringify({ rateLimitMs: Date.now() - startedProbe }))
  try { await authenticate(probeEmail, 'diagnostic-only') } catch (error) { if (error.status !== 401) throw error; console.log('Unknown-account check returned 401 as expected.') }
  const legacy = await (await collection('users')).findOne({ role: 'vendor' }, { projection: { _id: 1, role: 1, passwordHash: 1 } })
  console.log(JSON.stringify({ vendorIdentityExists: !!legacy, legacyPasswordPresent: !!legacy?.passwordHash }))
  if (legacy) {
    const started = Date.now()
    const record = await findAccount({ _id: legacy._id })
    console.log(JSON.stringify({ accountLookupMs: Date.now() - started, found: !!record, passwordFormatValid: /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(record?.passwordHash || ''), disabled: !!record?.disabled }))
  }
} catch (error) { console.log(JSON.stringify({ errorType: error.name, code: error.code, codeName: error.codeName })); process.exitCode = 1 }
finally { await closeDatabase() }
