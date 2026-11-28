import { ObjectId } from 'mongodb'
import { collection, transaction } from './database.js'
import { HttpError } from './http.js'

export const accountCollections = Object.freeze({ vendor: 'vendors', super_admin: 'superAdmins', customer: 'clients' })
const emailIndex = [{ key: { email: 1 }, unique: true }]
// The existing users collection remains a minimal identity index for global email uniqueness.
export const identities = () => collection('users', emailIndex)
export function accounts(role) {
  if (!Object.hasOwn(accountCollections, role)) throw new Error('Unknown account role')
  return collection(accountCollections[role], emailIndex)
}
export async function prepareAccounts() {
  await Promise.all([identities(), ...Object.keys(accountCollections).map(accounts)])
}
export function identityRecord(record) {
  return { _id: record._id, email: record.email, role: record.role, createdAt: record.createdAt }
}
export async function insertAccount(record, session) {
  await prepareAccounts()
  const save = async currentSession => {
    const entry = { ...record, _id: record._id || new ObjectId() }
    await (await identities()).insertOne(identityRecord(entry), { session: currentSession })
    await (await accounts(entry.role)).insertOne(entry, { session: currentSession })
    return entry
  }
  return session ? save(session) : transaction(save)
}
async function locateAccount(filter, session) {
  const registry = await identities()
  const identity = await registry.findOne(filter._id ? { _id: filter._id } : { email: filter.email }, { session })
  if (!identity) return null
  const target = await accounts(identity.role)
  if (await target.findOne({ _id: identity._id }, { session, projection: { _id: 1 } })) return target
  // Read old accounts until the explicit one-time migration has run. Login never migrates data.
  return identity.passwordHash ? registry : null
}
export async function findAccount(filter, options = {}) {
  const table = await locateAccount(filter, options.session)
  return table ? table.findOne(filter, options) : null
}
export async function updateAccount(filter, update, options = {}) {
  await prepareAccounts()
  const save = async session => {
    const table = await locateAccount(filter, session)
    return table ? table.findOneAndUpdate(filter, update, { ...options, session }) : null
  }
  return options.session ? save(options.session) : transaction(save)
}
export async function accountPage(filter, query, projection) {
  const condition = { ...filter }
  if (query.after) {
    if (typeof query.after !== 'string' || !/^[0-9a-f]{24}$/i.test(query.after)) throw new HttpError(400, 'Invalid account cursor')
    condition._id = { $lt: new ObjectId(query.after) }
  }
  const pipeline = Object.values(accountCollections).map((from, index) => ({
    $lookup: { from, localField: '_id', foreignField: '_id', as: 'account' + index },
  }))
  pipeline.push({ $replaceRoot: { newRoot: { $ifNull: [
    { $arrayElemAt: ['$account0', 0] }, { $arrayElemAt: ['$account1', 0] }, { $arrayElemAt: ['$account2', 0] }, '$$ROOT',
  ] } } }, { $match: condition }, { $sort: { _id: -1 } }, { $limit: 51 }, { $project: projection })
  const rows = await (await identities()).aggregate(pipeline).toArray()
  return { records: rows.slice(0, 50), next: rows.length > 50 ? rows[49]._id.toString() : null }
}

export async function migrateLegacyAccount(accountId) {
  await prepareAccounts()
  const registry = await identities()
  return transaction(async session => {
    const record = await registry.findOne({ _id: accountId, passwordHash: { $exists: true } }, { session })
    if (!record) return false
    const target = await accounts(record.role)
    if (await target.findOne({ _id: record._id }, { session })) throw new Error('Account migration conflict; no record overwritten')
    await target.insertOne(record, { session })
    await registry.replaceOne({ _id: record._id }, identityRecord(record), { session })
    return true
  })
}
