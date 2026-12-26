// Helpers for the tests that talk to the running site.
import { createHmac } from 'node:crypto'

export const APP_PORT = 3101
export const WEBHOOK_SECRET = 'test-webhook-secret'
const APP = `http://localhost:${APP_PORT}`
const FAKE = 'http://127.0.0.1:54399'

const post = async (path, body) => {
  const res = await fetch(FAKE + path, { method: 'POST', body })
  const json = await res.json()
  if (!res.ok) throw new Error(`${path}: ${json.message}`)
  return json
}
export const resetServices = () => post('/_reset')
export const sql = (query) => post('/_sql', query)
export const control = (changes) => post('/_control', JSON.stringify(changes))
export const markPaid = (orderId) => post('/_paid', orderId)

/** The cookie Supabase sets after sign-in. The fake accepts any signature. */
function sessionCookie(userId) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url')
  const expires = Math.floor(Date.now() / 1000) + 3600
  const token = [encode({ alg: 'HS256', typ: 'JWT' }), encode({ sub: userId, role: 'authenticated', exp: expires }), 'c2ln'].join('.')
  return `sb-test-ref-auth-token=base64-${encode({
    access_token: token, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: expires, user: { id: userId },
  })}`
}

/** Sends a request, signed in as `user` when given, and does not follow redirects. */
export async function request(method, path, { body, user, headers } = {}) {
  const res = await fetch(APP + path, {
    method,
    redirect: 'manual',
    headers: { 'content-type': 'application/json', ...(user && { cookie: sessionCookie(user) }), ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })
  const bytes = Buffer.from(await res.arrayBuffer())
  const html = bytes.toString()
  let json
  try {
    json = JSON.parse(html)
  } catch {}
  return { status: res.status, location: res.headers.get('location') ?? '', html, json, bytes, headers: Object.fromEntries(res.headers) }
}

/** What a visitor reads on a page: no tags, no scripts. */
export const visibleText = (html) => html
  .replace(/<script.*?<\/script>/gs, '').replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

const sign = (body) => createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex')

export function sendWebhook(event, payload, signature) {
  const body = JSON.stringify({ event, payload })
  const header = signature ?? sign(body)
  return request('POST', '/api/webhooks/razorpay', { body, headers: header ? { 'x-razorpay-signature': header } : {} })
}
export const paymentCaptured = (orderId, { amount = 235900, currency = 'INR', signature } = {}) =>
  sendWebhook('payment.captured', { payment: { entity: { id: `pay_${orderId}`, order_id: orderId, amount, currency } } }, signature)
export const refundProcessed = (orderId, amount, refunded) =>
  sendWebhook('refund.processed', {
    payment: { entity: { id: `pay_${orderId}`, order_id: orderId, amount, amount_refunded: refunded } },
    refund: { entity: { id: 'refund' } },
  })

/** A batch taking enrollments, starting in 10 days. ₹1,999 + 18% GST = ₹2,359 (235900 paise). */
export const addOpenBatch = (id, price = 1999) => sql(`
  insert into cohorts (id, course_id, start_date, end_date, price, status)
  values ('${id}', 'esp32-iot-fundamentals', current_date + 10, current_date + 60, ${price}, 'enrolling')`)
export const addPayment = (orderId, userId, { cohort = 'open-1', status = 'created' } = {}) => sql(`
  insert into payments (user_id, cohort_id, razorpay_order_id, amount, status)
  values ('${userId}', '${cohort}', '${orderId}', 2359, '${status}')`)
export const enrollments = (userId, cohort = 'open-1') => sql(`
  select e.status, p.razorpay_order_id as order_id from enrollments e left join payments p on p.id = e.payment_id
  where e.user_id = '${userId}' and e.cohort_id = '${cohort}'`)
export const paymentStatus = async (orderId) =>
  (await sql(`select status from payments where razorpay_order_id = '${orderId}'`))[0].status
