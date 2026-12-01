import { spawnSync } from 'node:child_process'
if (!process.env.MONGODB_URI) throw new Error('Database configuration required')
// Each suite creates and drops only its own randomly named dweep_test_* database.
const result = spawnSync(process.execPath, ['--test', 'tests/accounts.test.js', 'tests/dashboards.test.js'], {
  env: { ...process.env, TEST_MONGO_URI: process.env.MONGODB_URI, TEST_ALLOW_REMOTE: '1' }, stdio: 'inherit',
})
process.exitCode = result.status ?? 1
