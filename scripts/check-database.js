import { closeDatabase, collection } from '../src/server/database.js'

const missing = ['MONGODB_URI', 'MONGODB_DATABASE'].filter(key => !process.env[key]?.trim())
if (missing.length) {
  console.error('Missing ' + missing.join(' and ') + '. Check the repository root .env.local file.')
  process.exitCode = 1
} else {
  try {
    // App-created users have ObjectId keys. This read checks access without retrieving an account.
    const users = await collection('users')
    await users.findOne({ _id: 'db-connection-check' }, { projection: { _id: 1 } })
    console.log('MongoDB connected. The app can read the users collection.')
  } catch (error) {
    // Driver messages can contain connection details. Print only a diagnosis.
    let hint = 'Check the cluster status, network connection, and Atlas IP access list.'
    if (error.code === 18 || /authentication failed|bad auth/i.test(error.message)) {
      hint = 'Authentication failed. Check the database username and encoded password in MONGODB_URI.'
    } else if (error.code === 13) {
      hint = 'Access denied. Check the database user permissions for MONGODB_DATABASE.'
    } else if (error.name === 'MongoParseError' || error.name === 'MongoInvalidArgumentError') {
      hint = 'Invalid database configuration. Check MONGODB_URI and MONGODB_DATABASE.'
    } else if (['ENOTFOUND', 'ENODATA', 'EAI_AGAIN'].includes(error.code) || error.syscall === 'querySrv') {
      hint = 'DNS lookup failed. Check the cluster hostname and the DNS or VPN on this network.'
    } else if (/TLS|SSL|certificate/i.test(error.message)) {
      hint = 'TLS handshake failed. Check the Atlas IP access list and whether your network or VPN permits the connection.'
    }
    console.error('MongoDB check failed. ' + hint)
    process.exitCode = 1
  } finally {
    await closeDatabase()
  }
}
