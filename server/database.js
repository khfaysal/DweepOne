import { MongoClient } from 'mongodb'

let client
const ready = new Map()

export function collection(name, indexes = []) {
  if (!ready.has(name)) {
    const { MONGODB_URI, MONGODB_DATABASE } = process.env
    if (!MONGODB_URI || !MONGODB_DATABASE) throw new Error('Missing database configuration')
    client ??= new MongoClient(MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 5000 })
    const table = client.db(MONGODB_DATABASE).collection(name)
    const initialized = indexes.length ? table.createIndexes(indexes) : Promise.resolve()
    ready.set(name, initialized.then(() => table).catch(error => {
      ready.delete(name)
      throw error
    }))
  }
  return ready.get(name)
}

export async function closeDatabase() {
  ready.clear()
  const active = client
  client = undefined
  await active?.close()
}

export function transaction(work) {
  return client.withSession(session => session.withTransaction(() => work(session)))
}
