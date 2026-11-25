import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { passwordLimits } from '../src/shared/password-policy.js'
import { createUser } from '../src/server/auth.js'
import { closeDatabase } from '../src/server/database.js'
import { HttpError } from '../src/server/http.js'

const [name, email] = process.argv.slice(2)
if (!name || !email || process.argv.length !== 4) {
  console.error('Usage: npm run admin:create -- "Full name" email@example.com')
  process.exitCode = 1
} else {
  const muted = new Writable({ write(chunk, encoding, done) { done() } })
  const input = createInterface({ input: process.stdin, output: muted, terminal: Boolean(process.stdin.isTTY) })
  try {
    const { min, max } = passwordLimits('super_admin')
    if (process.stdin.isTTY) process.stderr.write(`New account password (${min}–${max} characters, hidden): `)
    const password = await input.question('')
    const account = await createUser({ name, email, password }, 'super_admin')
    console.log('\nCreated admin account for ' + account.email)
  } catch (error) {
    console.error(error instanceof HttpError ? error.message : 'Could not create the admin account. Check the database configuration.')
    process.exitCode = 1
  } finally {
    input.close()
    await closeDatabase()
  }
}
