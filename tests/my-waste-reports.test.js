import assert from 'node:assert/strict'
import test from 'node:test'
import { MongoClient, ObjectId } from 'mongodb'
import plasticloop from '../api/plasticloop.js'
import { signIn } from '../src/server/auth.js'
import { closeDatabase } from '../src/server/database.js'
import { call } from './api-client.js'

test('the customer endpoint reflects admin updates and only lists the session owner’s reports', async t => {
  const accounts = ['customer', 'customer', 'vendor', 'super_admin'].map((role, index) => ({
    _id: new ObjectId(), role, name: `Person ${index}`, email: `person${index}@example.org`, access: 'owner',
  }))
  const [reporter, other, vendor, admin] = accounts
  const sessions = new Map()
  const reports = []
  const sameId = (left, right) => left.toString() === right.toString()
  const accountTable = { findOne: async ({ _id }) => accounts.find(account => sameId(account._id, _id)) }
  function project(report, fields) {
    const selected = { _id: report._id }
    for (const path of Object.keys(fields)) {
      const [field, nested] = path.split('.')
      if (!(field in report)) continue
      if (!nested) selected[field] = report[field]
      else {
        selected[field] ||= report[field].map(() => ({}))
        report[field].forEach((entry, index) => { selected[field][index][nested] = entry[nested] })
      }
    }
    return selected
  }
  const tables = {
    users: accountTable, clients: accountTable, vendors: accountTable, superAdmins: accountTable,
    sessions: {
      insertOne: async session => sessions.set(session._id, session),
      findOne: async ({ _id, expiresAt }) => sessions.get(_id)?.expiresAt > expiresAt.$gt ? sessions.get(_id) : null,
    },
    wasteReports: {
      insertOne: async record => {
        const _id = new ObjectId()
        reports.push({ ...record, _id })
        return { insertedId: _id }
      },
      findOne: async ({ _id }) => reports.find(report => sameId(report._id, _id)),
      updateOne: async (filter, update) => {
        const report = reports.find(row => sameId(row._id, filter._id) && row.status === filter.status && row.revision === filter.revision)
        if (!report) return { matchedCount: 0 }
        Object.assign(report, update.$set)
        report.revision += update.$inc.revision
        report.statusHistory.push(update.$push.statusHistory)
        return { matchedCount: 1 }
      },
      find: (filter, options) => {
        const matches = reports.filter(report => report.reporterId === filter.reporterId &&
          (!filter._id || report._id.toString() < filter._id.$lt.toString()))
        return { sort: () => ({ limit: limit => ({
          toArray: async () => matches.reverse().slice(0, limit).map(report => project(report, options.projection)),
        }) }) }
      },
    },
  }
  const env = [process.env.MONGODB_URI, process.env.MONGODB_DATABASE]
  process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017'
  process.env.MONGODB_DATABASE = 'mock_waste_reports'
  t.mock.method(MongoClient.prototype, 'db', () => ({ collection: name => ({ createIndexes: async () => {}, ...tables[name] }) }))
  t.after(async () => {
    await closeDatabase()
    for (const [index, key] of ['MONGODB_URI', 'MONGODB_DATABASE'].entries()) {
      if (env[index] === undefined) delete process.env[key]
      else process.env[key] = env[index]
    }
  })

  async function session(user, panel) {
    const headers = { 'x-dweep-panel': panel }
    let cookie
    await signIn({ headers }, { setHeader: (_name, value) => { cookie = value.split(';')[0] } }, user)
    return { headers, cookie }
  }
  const reporterSession = await session(reporter, 'client')
  const otherSession = await session(other, 'client')
  const adminSession = await session(admin, 'super-admin')
  const list = (sessionOptions, query) => call(plasticloop, { ...sessionOptions, query: { ...query, plasticloopRoute: 'waste-reports' } })
  const submit = (sessionOptions, body) => call(plasticloop, {
    ...sessionOptions, method: 'POST', query: { plasticloopRoute: 'waste-reports' },
    body: { category: 'plastic', currentLocation: { longitude: 92.32, latitude: 20.62, accuracy: 5 }, ...body },
  })
  const decide = (status, revision, remarks, sessionOptions = adminSession) => call(plasticloop, {
    ...sessionOptions, method: 'POST', query: { plasticloopRoute: 'admin-waste-map' },
    body: { action: 'status', reportId, status, revision, remarks },
  })

  assert.equal((await list()).code, 401)
  assert.equal((await list(await session(vendor, 'vendor'))).code, 403)
  assert.equal((await list(adminSession)).code, 403)
  assert.deepEqual((await list(reporterSession)).body, { reports: [], next: null })
  const submitted = await submit(reporterSession, { description: 'Waste beside the jetty', reporterId: other._id.toString() })
  assert.equal(submitted.code, 201)
  const reportId = submitted.body.id
  reports.push({ _id: new ObjectId(), reporterEmail: reporter.email, status: 'pending' })
  const initial = await list(reporterSession)
  assert.equal(initial.headers['Cache-Control'], 'no-store')
  assert.deepEqual(initial.body.reports.map(report => report.status), ['pending'])
  assert.deepEqual((await list(otherSession, { reporterId: reporter._id.toString(), id: reportId })).body.reports, [])
  assert.deepEqual((await list(otherSession, { before: reportId })).body.reports, [])
  const otherReport = await submit(otherSession)
  assert.equal(otherReport.code, 201)
  assert.deepEqual((await list(otherSession)).body.reports.map(row => row._id), [otherReport.body.id])
  assert.equal((await list(reporterSession, { before: 'invalid' })).code, 400)
  assert.equal((await decide('approved', 0, 'Reviewed', otherSession)).code, 403)
  assert.equal((await decide('approved', 0, 'Reviewed')).code, 200)
  assert.equal((await list(reporterSession)).body.reports[0].status, 'approved')
  assert.equal((await decide('in_progress', 1, 'Collector assigned')).code, 200)
  assert.equal((await list(reporterSession)).body.reports[0].status, 'in_progress')
  reports[0].photos = [{ url: 'https://res.cloudinary.com/example/original.jpg' }]
  reports[0].cleanupPhotos = [{ url: 'https://res.cloudinary.com/example/cleanup.jpg', uploadedBy: admin._id }]
  assert.equal((await decide('completed', 2, 'Cleanup confirmed')).code, 200)
  const completed = (await list(reporterSession)).body.reports[0]
  assert.equal(completed.status, 'completed')
  assert.equal(completed.remarks, 'Cleanup confirmed')
  assert.deepEqual(completed.statusHistory.map(entry => entry.status), ['pending', 'approved', 'in_progress', 'completed'])
  assert.equal(completed.description, 'Waste beside the jetty')
  assert.equal(completed.photos.length, 1)
  assert.equal(completed.cleanupPhotos.length, 1)
  for (const field of ['reporterId', 'reporterEmail', 'review', 'confirmedBy']) {
    assert.equal(completed[field], undefined)
  }
  assert.equal(completed.statusHistory.at(-1).actorId, undefined)
  assert.equal(completed.cleanupPhotos[0].uploadedBy, undefined)

  for (let index = 0; index < 20; index++) {
    assert.equal((await submit(reporterSession)).code, 201)
  }
  const page = (await list(reporterSession)).body
  assert.equal(page.reports.length, 20)
  assert.ok(page.next)
  assert.deepEqual((await list(reporterSession, { before: page.next })).body.reports.map(row => row._id), [reportId])
})
