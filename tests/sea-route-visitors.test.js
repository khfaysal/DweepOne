import test from 'node:test'
import assert from 'node:assert/strict'
import { createQrMatrix } from '../src/shared/qr.js'
import { getDailyVisitorCount, recordVisitorScan, scanPayload } from '../src/server/sea-route-visitors.js'
import handler from '../src/server/routes/sea-route-visitors.js'

function mockDailyStores() {
  const counts = new Map()
  const scans = new Map()
  return {
    countsTable: {
      async findOne(query) {
        return counts.get(query._id) || null
      },
      async findOneAndUpdate(query, update) {
        const current = counts.get(query._id) || { _id: query._id, count: 0, updatedAt: null }
        const next = {
          _id: query._id,
          count: current.count + (update.$inc?.count || 0),
          updatedAt: update.$set?.updatedAt || current.updatedAt,
        }
        counts.set(query._id, next)
        return next
      },
    },
    scansTable: {
      async insertOne(doc) {
        if (scans.has(doc._id)) {
          const error = new Error('Duplicate scan')
          error.code = 11000
          throw error
        }
        scans.set(doc._id, doc)
        return { insertedId: doc._id }
      },
    },
  }
}

function assertFinder(matrix, top, left) {
  for (let r = 0; r < 7; r++) {
    for (let c = 0; c < 7; c++) {
      const expected = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)
      assert.equal(matrix[top + r][left + c], expected, `finder(${top + r},${left + c})`)
    }
  }
}

test('QR matrix generator produces valid finder, timing and version-7+ matrices', () => {
  const matrix = createQrMatrix('http://localhost:5173/#/service/transfer?scan=incoming')
  const size = matrix.length
  assert.ok(size >= 29 && (size - 17) % 4 === 0)
  assertFinder(matrix, 0, 0)
  assertFinder(matrix, 0, size - 7)
  assertFinder(matrix, size - 7, 0)
  assert.equal(matrix[size - 8][8], true)
  for (let i = 8; i < size - 8; i++) {
    assert.equal(matrix[6][i], i % 2 === 0)
    assert.equal(matrix[i][6], i % 2 === 0)
  }

  const longUrl = 'https://dweep-one-preview-example-domain.vercel.app/#/service/transfer?scan=incoming&ship=keari-sindbad-express-jetty-1'
  const large = createQrMatrix(longUrl)
  assert.ok(large.length >= 45)
  assertFinder(large, 0, large.length - 7)

  assert.throws(() => createQrMatrix(''), /required/)
  assert.throws(() => createQrMatrix('x'.repeat(300)), /exceeds/)
})

test('incoming ship QR scans increment today count, ignore outgoing departures and deduplicate scanId', async () => {
  const { countsTable, scansTable } = mockDailyStores()
  const dayOne = Date.parse('2026-12-02T09:00:00+06:00')
  const dayTwo = Date.parse('2026-12-03T09:00:00+06:00')

  assert.deepEqual(await getDailyVisitorCount(countsTable, dayOne), {
    date: '2026-12-02', count: 0, updatedAt: null, acceptingScans: true,
    nextUpdateAt: '2026-12-02T12:00:00.000Z',
  })

  const first = await recordVisitorScan(countsTable, scansTable, { direction: 'incoming', scanId: 'scan-passenger-001' }, dayOne)
  assert.equal(first.counted, true)
  assert.equal(first.duplicate, false)
  assert.equal(first.date, '2026-12-02')
  assert.equal(first.count, 1)

  const duplicate = await recordVisitorScan(countsTable, scansTable, { direction: 'incoming', scanId: 'scan-passenger-001' }, dayOne)
  assert.equal(duplicate.counted, false)
  assert.equal(duplicate.duplicate, true)
  assert.equal(duplicate.count, 1)

  const second = await recordVisitorScan(countsTable, scansTable, { direction: 'incoming', scanId: 'scan-passenger-002' }, dayOne)
  assert.equal(second.counted, true)
  assert.equal(second.count, 2)

  const outgoing = await recordVisitorScan(countsTable, scansTable, { direction: 'outgoing', scanId: 'scan-outgoing-001' }, dayOne)
  assert.equal(outgoing.counted, false)
  assert.equal(outgoing.duplicate, false)
  assert.equal(outgoing.count, 2)

  const nextDay = await recordVisitorScan(countsTable, scansTable, { direction: 'incoming', scanId: 'scan-passenger-003' }, dayTwo)
  assert.equal(nextDay.date, '2026-12-03')
  assert.equal(nextDay.count, 1)
  assert.equal((await getDailyVisitorCount(countsTable, dayOne)).count, 2)
})

test('scans open at 6 AM, close at 6 PM and saved totals roll over only at next 6 AM Bangladesh time', async () => {
  const { countsTable, scansTable } = mockDailyStores()
  const at = time => Date.parse(time + '+06:00')
  const scan = (time, scanId) => recordVisitorScan(countsTable, scansTable, { scanId }, at(time))
  const first = await scan('2026-12-02T06:00:00', 'morning-scan')
  assert.equal(first.count, 1)
  assert.equal(first.counted, true)
  const last = await scan('2026-12-02T17:59:59.999', 'evening-scan')
  assert.equal(last.count, 2)
  assert.equal(last.counted, true)

  for (const time of ['2026-12-02T18:00:00', '2026-12-02T23:59:59', '2026-12-03T00:00:00', '2026-12-03T05:59:59.999']) {
    const saved = await getDailyVisitorCount(countsTable, at(time))
    assert.equal(saved.date, '2026-12-02')
    assert.equal(saved.count, 2)
    assert.equal(saved.acceptingScans, false)
    assert.equal(saved.nextUpdateAt, '2026-12-03T00:00:00.000Z')
    const rejected = await scan(time, 'outside-hours-scan')
    assert.equal(rejected.counted, false)
    assert.equal(rejected.reason, 'outside-hours')
    assert.equal(rejected.count, 2)
  }

  const nextMorning = await getDailyVisitorCount(countsTable, at('2026-12-03T06:00:00'))
  assert.equal(nextMorning.count, 0)
  assert.equal(nextMorning.date, '2026-12-03')
  assert.equal(nextMorning.acceptingScans, true)
  // A rejected scan did not reserve the ID or alter the stored count.
  const accepted = await scan('2026-12-03T06:00:00', 'outside-hours-scan')
  assert.equal(accepted.counted, true)
  assert.equal(accepted.count, 1)
  assert.equal((await getDailyVisitorCount(countsTable, at('2026-12-02T12:00:00'))).count, 2)
  assert.equal((await getDailyVisitorCount(countsTable, at('2027-01-01T05:59:59'))).date, '2026-12-31')
  assert.equal((await getDailyVisitorCount(countsTable, at('2027-01-01T06:00:00'))).date, '2027-01-01')
})

test('scanPayload and sea-route-visitors route validate inputs and methods', async () => {
  assert.deepEqual(scanPayload({}), { direction: 'incoming', scanId: undefined })
  assert.throws(() => scanPayload({ direction: 'inbound' }), /direction/)
  assert.throws(() => scanPayload({ direction: 'incoming', scanId: 'bad' }), /scan reference/)

  let statusCode = 0
  let payload = null
  const res = {
    setHeader() {},
    status(code) { statusCode = code; return this },
    json(data) { payload = data; return this },
  }
  await handler({ method: 'DELETE', headers: {} }, res)
  assert.equal(statusCode, 405)
  assert.equal(payload.error, 'Method unavailable.')

  // Public POST validates payload before database access and requires no auth cookie.
  await handler({ method: 'POST', headers: { 'content-type': 'application/json' }, body: { direction: 'invalid' } }, res)
  assert.equal(statusCode, 400)
  assert.equal(payload.error, 'Choose an incoming or outgoing direction.')
})
