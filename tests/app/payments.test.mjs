import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { USERS } from '../support/database.mjs'
import {
  addOpenBatch, addPayment, control, enrollments, markPaid, paymentCaptured, paymentStatus, refundProcessed, request, resetServices, sql,
} from '../support/app.mjs'

const { asha, bina, chitra } = USERS

before(async () => {
  await resetServices()
  await addOpenBatch('open-1')
  await addOpenBatch('cheap', 1000)
  for (const [order, user] of [['order_ok', asha], ['order_second', asha], ['order_retry', bina], ['order_wrong', chitra], ['order_race', chitra]]) {
    await addPayment(order, user)
  }
  await addPayment('order_refunded', chitra, { status: 'refunded' })
})

test('webhooks without a valid signature are refused', async () => {
  for (const signature of ['', '0'.repeat(64), 'é'.repeat(32)]) {
    assert.equal((await paymentCaptured('order_ok', { signature })).status, 400)
  }
  assert.equal((await enrollments(asha)).length, 0)
})

test('a payment enrolls the student and sends one email, however often it is delivered', async () => {
  for (let i = 0; i < 2; i++) {
    assert.equal((await paymentCaptured('order_ok')).status, 200)
    assert.equal((await enrollments(asha)).length, 1)
    assert.equal(await paymentStatus('order_ok'), 'captured')
    assert.equal((await control({})).emailsSent, 1)
  }
})

test('a second payment for the same batch keeps the first enrollment', async () => {
  assert.equal((await paymentCaptured('order_second')).status, 200)
  assert.deepEqual(await enrollments(asha), [{ status: 'active', order_id: 'order_ok' }])
})

test('if enrolling fails, Razorpay is asked to retry, and the retry enrolls', async () => {
  await control({ failing: ['POST enrollments'] })
  assert.equal((await paymentCaptured('order_retry')).status, 500)
  assert.equal((await enrollments(bina)).length, 0)
  await control({ failing: [] })
  assert.equal((await paymentCaptured('order_retry')).status, 200)
  assert.equal((await enrollments(bina)).length, 1)
})

test('a wrong amount, a wrong currency, a refunded payment or an unknown order never enrolls', async () => {
  await paymentCaptured('order_wrong', { amount: 100 })
  await paymentCaptured('order_wrong', { currency: 'USD' })
  assert.equal(await paymentStatus('order_wrong'), 'created')
  await paymentCaptured('order_refunded')
  assert.equal(await paymentStatus('order_refunded'), 'refunded')
  assert.equal((await paymentCaptured('order_unknown')).status, 404)
  assert.equal((await enrollments(chitra)).length, 0)
})

test('two deliveries at once enroll once, and a failed email does no harm', async () => {
  await control({ email: 'fails' })
  const replies = await Promise.all([paymentCaptured('order_race'), paymentCaptured('order_race')])
  await control({ email: 'ok' })
  assert.deepEqual(replies.map((r) => r.status), [200, 200])
  assert.equal((await enrollments(chitra)).length, 1)
})

test('checkout, payment and refund for one student', async () => {
  const checkout = (user = asha) => request('POST', '/api/orders/create', { user, body: { cohortId: 'cheap', courseSlug: 'esp32-iot-fundamentals' } })

  assert.equal((await request('POST', '/api/orders/create', { body: { cohortId: 'cheap', courseSlug: 'esp32-iot-fundamentals' } })).status, 401)

  const first = await checkout()
  assert.equal(first.status, 200)
  assert.equal(first.json.amount, 118000) // ₹1,000 + 18% GST, in paise
  const { orderId } = first.json
  assert.equal((await checkout()).json.orderId, orderId, 'a second click reuses the order')
  assert.deepEqual(await sql(`select amount, status from payments where cohort_id = 'cheap'`), [{ amount: 1180, status: 'created' }])

  await markPaid(orderId)
  assert.equal((await checkout()).status, 409, 'a paid order cannot be paid again while the webhook is on its way')

  await paymentCaptured(orderId, { amount: 118000 })
  assert.equal((await request('GET', `/api/enrollments/status?orderId=${orderId}`, { user: asha })).json.enrolled, true)

  await refundProcessed(orderId, 118000, 50000)
  assert.equal((await enrollments(asha, 'cheap'))[0].status, 'active', 'a partial refund keeps access')

  await control({ failing: ['PATCH enrollments'] })
  assert.equal((await refundProcessed(orderId, 118000, 118000)).status, 500)
  assert.equal((await enrollments(asha, 'cheap'))[0].status, 'active')
  await control({ failing: [] })

  assert.equal((await refundProcessed(orderId, 118000, 118000)).status, 200)
  assert.equal((await enrollments(asha, 'cheap'))[0].status, 'suspended', 'a full refund ends access')
  assert.equal(await paymentStatus(orderId), 'refunded')

  const again = await checkout()
  assert.equal(again.status, 409)
  assert.match(again.json.error, /cancelled/)
})

test('a student who paid twice keeps the course until both payments are refunded', async () => {
  await refundProcessed('order_ok', 235900, 235900)
  assert.deepEqual(await enrollments(asha), [{ status: 'active', order_id: 'order_second' }])
  await refundProcessed('order_second', 235900, 235900)
  assert.equal((await enrollments(asha))[0].status, 'suspended')
})
