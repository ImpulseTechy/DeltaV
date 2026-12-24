/**
 * Stand-ins for Supabase, Razorpay, Resend and the Google Sheet, on one local port.
 * Supabase requests are turned into SQL and run with the caller's role, so the project's real
 * security rules apply. It understands only the kinds of request this app makes.
 *
 * Tests steer it with POST /_reset, /_sql (run a query), /_control and /_paid (mark an order paid).
 */
import http from 'node:http'
import { VISITOR, createDatabase, runAs, signedIn } from './database.mjs'

export const FAKE_PORT = 54399
export const FAKE_SERVICE_KEY = 'service-key'

let db
let razorpayOrders
let control

async function reset() {
  await db?.close()
  db = await createDatabase()
  razorpayOrders = {}
  // failing: requests that return an error, e.g. "POST enrollments"
  control = { failing: [], email: 'ok', sheet: 'ok', emailsSent: 0 }
}

const name = (s) => `"${s.replace(/[^a-z_0-9]/gi, '')}"`
const FOREIGN_KEYS = { cohorts: 'cohort_id', courses: 'course_id', profiles: 'user_id', payments: 'payment_id' }
const OPERATORS = { eq: '=', neq: '<>', gte: '>=', lte: '<=', gt: '>', lt: '<' }

/** "a, b(c, d)" → ["a", "b(c, d)"] */
function splitColumns(list) {
  const parts = []
  let depth = 0
  let part = ''
  for (const ch of list) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      parts.push(part.trim())
      part = ''
    } else part += ch
  }
  if (part.trim()) parts.push(part.trim())
  return parts
}

/** Supabase's select syntax, including joined tables such as "cohorts ( id, courses ( title ) )". */
function selectList(columns, alias) {
  return splitColumns(columns).map((column) => {
    const join = column.match(/^(\w+)(?:!\w+)?\s*\((.*)\)$/s)
    if (!join) return column === '*' ? `${alias}.*` : `${alias}.${name(column)}`
    const [, table, inner] = join
    const joined = `${alias}_${table}`
    return `(select row_to_json(row) from (select ${selectList(inner, joined)} from ${name(table)} ${joined}
      where ${joined}.id = ${alias}.${FOREIGN_KEYS[table]}) row) as ${name(table)}`
  }).join(', ')
}

/** "?user_id=eq.1&cohorts.course_id=eq.x" → a where clause and its values. */
function whereClause(params) {
  const values = []
  const conditions = []
  for (const [key, text] of params) {
    if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(key)) continue
    const [, operator, value] = text.match(/^(eq|neq|gte|lte|gt|lt|in|is)\.(.*)$/s) ?? []
    if (!operator) throw new Error(`fake-services does not support the filter ${key}=${text}`)
    const [table, column] = key.split('.')
    const target = column
      ? `(select j.${name(column)} from ${name(table)} j where j.id = t.${FOREIGN_KEYS[table]})`
      : `t.${name(key)}`
    if (operator === 'is') conditions.push(`${target} is ${value === 'null' ? 'null' : value === 'true'}`)
    else if (operator === 'in') {
      values.push(value.slice(1, -1).split(',').map((v) => v.replaceAll('"', '')))
      conditions.push(`${target}::text = any($${values.length})`)
    } else {
      values.push(value)
      conditions.push(`${target} ${OPERATORS[operator]} $${values.length}`)
    }
  }
  return { where: conditions.length ? ` where ${conditions.join(' and ')}` : '', values }
}

function callerOf(headers) {
  const token = (headers.authorization ?? '').replace('Bearer ', '')
  if (token === FAKE_SERVICE_KEY) return { role: 'service_role' }
  try {
    const { sub } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'))
    return sub ? signedIn(sub) : VISITOR
  } catch {
    return VISITOR
  }
}

async function databaseRequest(req, url, body) {
  const table = url.pathname.replace('/rest/v1/', '')
  const caller = callerOf(req.headers)

  if (table.startsWith('rpc/')) {
    const args = JSON.parse(body || '{}')
    const list = Object.keys(args).map((key, i) => `${name(key)} => $${i + 1}`)
    const { rows } = await runAs(db, caller, (tx) =>
      tx.query(`select ${name(table.slice(4))}(${list}) as value`, Object.values(args)))
    return { status: 200, json: rows[0].value }
  }
  if (control.failing.includes(`${req.method} ${table}`)) {
    return { status: 500, json: { message: 'injected failure', code: 'XX000' } }
  }

  const prefer = req.headers.prefer ?? ''
  const select = url.searchParams.get('select') || '*'
  const { where, values } = whereClause(url.searchParams)
  const returning = prefer.includes('return=representation')
    ? ` returning ${splitColumns(select).map((c) => (c === '*' ? '*' : name(c)))}` : ''
  const headers = {}

  const rows = await runAs(db, caller, async (tx) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      if (prefer.includes('count=exact')) {
        const count = await tx.query(`select count(*)::int as n from ${name(table)} t${where}`, values)
        headers['content-range'] = `*/${count.rows[0].n}`
        if (req.method === 'HEAD') return []
      }
      const order = (url.searchParams.get('order') ?? '').split(',').filter(Boolean).map((part) => {
        const [column, direction] = part.split('.')
        return `t.${name(column)}${direction === 'desc' ? ' desc' : ''}`
      })
      const limit = Number(url.searchParams.get('limit'))
      return (await tx.query(
        `select ${selectList(select, 't')} from ${name(table)} t${where}` +
        `${order.length ? ` order by ${order}` : ''}${limit ? ` limit ${limit}` : ''}`, values)).rows
    }

    if (req.method === 'DELETE') return (await tx.query(`delete from ${name(table)} t${where}${returning}`, values)).rows

    const data = JSON.parse(body)
    if (req.method === 'PATCH') {
      const set = Object.keys(data).map((key, i) => `${name(key)} = $${values.length + i + 1}`)
      return (await tx.query(`update ${name(table)} t set ${set}${where}${returning}`, [...values, ...Object.values(data)])).rows
    }

    const records = Array.isArray(data) ? data : [data]
    const keys = Object.keys(records[0])
    let n = 0
    const tuples = records.map(() => `(${keys.map(() => `$${++n}`)})`)
    const conflictColumns = (url.searchParams.get('on_conflict') || 'id').split(',').map(name)
    const conflict = prefer.includes('ignore-duplicates') ? ` on conflict (${conflictColumns}) do nothing`
      : prefer.includes('merge-duplicates')
        ? ` on conflict (${conflictColumns}) do update set ${keys.map((k) => `${name(k)} = excluded.${name(k)}`)}` : ''
    return (await tx.query(
      `insert into ${name(table)} (${keys.map(name)}) values ${tuples}${conflict}${returning}`,
      records.flatMap((record) => keys.map((key) => record[key])))).rows
  })

  // .single() and .maybeSingle() ask for exactly one object.
  if ((req.headers.accept ?? '').includes('pgrst.object')) {
    return rows.length === 1 ? { status: 200, json: rows[0] }
      : { status: 406, json: { code: 'PGRST116', message: `${rows.length} rows`, details: `${rows.length} rows` } }
  }
  return { status: req.method === 'POST' ? 201 : 200, json: rows, headers }
}

async function handle(req, url, body) {
  const path = url.pathname

  // For the tests themselves
  if (path === '/_reset') return reset().then(() => ({ status: 200, json: {} }))
  if (path === '/_sql') return { status: 200, json: (await db.query(body)).rows }
  if (path === '/_control') return { status: 200, json: Object.assign(control, JSON.parse(body)) }
  if (path === '/_paid') {
    razorpayOrders[body].status = 'paid'
    return { status: 200, json: {} }
  }

  if (path === '/sheet') {
    if (control.sheet === 'hangs') return null
    return { status: control.sheet === 'ok' ? 200 : 500, json: {} }
  }
  if (path.startsWith('/resend/')) {
    if (control.email !== 'ok') return { status: 403, json: { name: 'validation_error', message: 'domain not verified', statusCode: 403 } }
    control.emailsSent++
    return { status: 200, json: { id: 'email' } }
  }
  if (path.startsWith('/razorpay/')) {
    if (req.method === 'GET') {
      const order = razorpayOrders[path.split('/').pop()]
      return order ? { status: 200, json: order } : { status: 400, json: { error: { description: 'no such order' } } }
    }
    const { amount, currency } = JSON.parse(body)
    const id = `order_new_${Object.keys(razorpayOrders).length + 1}`
    razorpayOrders[id] = { id, amount, currency, status: 'created' }
    return { status: 200, json: razorpayOrders[id] }
  }
  if (path === '/auth/v1/user') {
    const { sub } = callerOf(req.headers)
    return sub ? { status: 200, json: { id: sub, aud: 'authenticated', role: 'authenticated', email: 'student@example.test' } }
      : { status: 401, json: { message: 'not signed in' } }
  }
  if (path.startsWith('/auth/v1/admin/users/')) {
    return { status: 200, json: { id: path.split('/').pop(), email: 'student@example.test' } }
  }
  if (path.startsWith('/rest/v1/')) return databaseRequest(req, url, body)
  return { status: 404, json: { message: `fake-services has no ${path}` } }
}

export async function startFakeServices() {
  await reset()
  const server = http.createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    let reply
    try {
      reply = await handle(req, new URL(req.url, 'http://localhost'), body)
    } catch (error) {
      if (!['23505', '42501'].includes(error.code)) console.error('[fake-services]', req.method, req.url, error.message)
      reply = { status: error.code === '23505' ? 409 : 400, json: { message: error.message, code: error.code } }
    }
    if (!reply) return // hangs on purpose
    res.writeHead(reply.status, { 'content-type': 'application/json', ...reply.headers })
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(reply.json))
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(FAKE_PORT, '127.0.0.1', resolve))
  return server
}
