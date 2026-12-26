import assert from 'node:assert/strict'
import { test } from 'node:test'
import { safeNextPath } from '@/lib/auth/redirect'
import { formatDate, formatDateTime } from '@/lib/dates'
import { formatInr } from '@/lib/money'
import { nameProblem } from '@/lib/profile'
import { fromDbRows, toDbStatus } from '@/lib/roadmaps/progress'
import { cohortCreateSchema, courseCreateSchema } from '@/lib/validations/admin'
import { bookingSchema } from '@/lib/validations/booking'

test('sign-in only returns people to pages on this site', () => {
  assert.equal(safeNextPath('/courses/x?a=1#b'), '/courses/x?a=1#b')
  for (const bad of ['//evil.com', '/\\evil.com', '/\t/evil.com', '', null]) assert.equal(safeNextPath(bad), '/dashboard')
  assert.ok(safeNextPath('https://evil.com').startsWith('/'))
})

test('times are shown in Indian time, whatever the server uses', () => {
  assert.equal(formatDate('2026-12-24T20:00:00Z'), '25 Dec 2026')
  assert.match(formatDateTime('2026-12-24T14:30:00Z'), /8:00 pm IST$/)
})

test('prices use Indian grouping', () => assert.equal(formatInr(123456), '₹1,23,456'))

test('certificate names must be printable', () => {
  for (const good of ['Asha Rao', 'Ārjun Śarmā', "D'Souza-Pinto Jr."]) assert.equal(nameProblem(good), null, good)
  for (const bad of ['', 'A', 'योगेश', 'x'.repeat(81), 'Asha <b>', 'Asha 2']) assert.ok(nameProblem(bad), bad)
})

test('roadmap progress converts to and from the database', () => {
  assert.equal(toDbStatus('completed'), 'done')
  assert.deepEqual(
    fromDbRows([{ node_id: 'a', status: 'done' }, { node_id: 'b', status: 'in_progress' }, { node_id: 'c', status: 'pending' }]),
    { a: 'completed', b: 'in_progress' }
  )
  // The same topic in two roadmaps: finished in one is finished, whichever row comes first.
  const twice = [{ node_id: 'a', status: 'done' }, { node_id: 'a', status: 'in_progress' }]
  assert.deepEqual(fromDbRows(twice), { a: 'completed' })
  assert.deepEqual(fromDbRows(twice.reverse()), { a: 'completed' })
})

test('admin forms refuse a batch that ends before it starts and a bad course id', () => {
  const batch = { id: 'esp32-jan', course_id: 'esp32-iot-fundamentals', price: '1999', start_date: '2027-02-01', end_date: '2027-01-01' }
  assert.equal(cohortCreateSchema.safeParse(batch).success, false)
  assert.equal(cohortCreateSchema.safeParse({ ...batch, end_date: '2027-03-01' }).success, true)
  assert.equal(courseCreateSchema.safeParse({ id: '../admin', title: 'Bad id', price: 1 }).success, false)
})

test('workshops must be booked at least 14 days ahead', () => {
  const inDays = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)
  const booking = {
    contactName: 'Test Person', designation: 'Faculty', collegeName: 'Test College', collegeCity: 'Pune', collegeState: 'Maharashtra',
    officialEmail: 't@example.test', whatsappNumber: '9000000000', workshopTopic: 'iot-esp32', expectedStudents: '50-100',
    venue: 'Online', referralSource: 'Google',
  }
  assert.equal(bookingSchema.safeParse({ ...booking, preferredDate: inDays(30) }).success, true)
  assert.equal(bookingSchema.safeParse({ ...booking, preferredDate: inDays(5) }).success, false)
})
