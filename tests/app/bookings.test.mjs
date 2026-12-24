import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { USERS } from '../support/database.mjs'
import { control, request, resetServices, sql } from '../support/app.mjs'

const booking = {
  contactName: 'Test Person', designation: 'Faculty', collegeName: 'Test College', collegeCity: 'Pune', collegeState: 'Maharashtra',
  officialEmail: 't@example.test', whatsappNumber: '9000000000', workshopTopic: 'iot-esp32',
  preferredDate: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), alternateDate: '',
  expectedStudents: '50-100', venue: 'Online', additionalNotes: '', referralSource: 'Google',
}
let visitor = 0
// A new address each time, so the rate limit does not get in the way.
const book = (changes = {}) => request('POST', '/api/bookings/workshop', {
  body: { ...booking, ...changes }, headers: { 'x-forwarded-for': `10.0.0.${++visitor}` },
})

before(resetServices)

test('a booking is saved', async () => {
  assert.equal((await book()).status, 200)
  assert.equal((await sql('select 1 from workshop_bookings')).length, 1)
})

for (const [problem, changes] of Object.entries({
  'made-up topic': { workshopTopic: 'NOT-A-TOPIC' },
  'badly written date': { alternateDate: '31/12/2026' },
  'huge name': { contactName: 'x'.repeat(5000) },
  'made-up state': { collegeState: 'Nowhere' },
})) {
  test(`a ${problem} is refused`, async () => assert.equal((await book(changes)).status, 400))
}

test('one visitor cannot send bookings without end', async () => {
  const send = () => request('POST', '/api/bookings/workshop', { body: booking, headers: { 'x-forwarded-for': '10.9.9.9' } })
  const statuses = []
  for (let i = 0; i < 12; i++) statuses.push((await send()).status)
  assert.equal(statuses[0], 200)
  assert.equal(statuses.at(-1), 429)
})

test('visitors are told "success" only when the booking was stored somewhere', async () => {
  await control({ failing: ['POST workshop_bookings'] })
  assert.equal((await book()).status, 200, 'the Google Sheet still has it')

  await control({ sheet: 'fails' })
  const lost = await book()
  assert.equal(lost.status, 503)
  assert.match(lost.json.error, /could not save/)

  await control({ sheet: 'hangs' })
  const started = Date.now()
  assert.equal((await book()).status, 503)
  assert.ok(Date.now() - started < 14_000, 'gives up on a sheet that never answers')
  await control({ failing: [], sheet: 'ok' })
})

test('admins learn whether the approval email was sent', async () => {
  const [{ id }] = await sql('select id from workshop_bookings limit 1')
  const approve = () => request('PATCH', `/api/admin/bookings/${id}/approve`, { user: USERS.admin })
  await control({ email: 'fails' })
  assert.equal((await approve()).json.emailSent, false)
  await control({ email: 'ok' })
  assert.equal((await approve()).json.emailSent, true)
  assert.equal((await request('PATCH', `/api/admin/bookings/${id}/approve`, { user: USERS.bina })).status, 403)
})
