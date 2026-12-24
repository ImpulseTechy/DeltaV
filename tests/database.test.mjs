// Checks supabase_schema.sql and every migration on a throwaway Postgres.
import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { MIGRATIONS, SCHEMA, USERS, VISITOR, createOldDatabase, runAs, signedIn } from './support/database.mjs'

describe('database', () => {
  let db
  const rows = async (who, query) => (await runAs(db, who, (tx) => tx.query(query))).rows
  /** True when the database refuses the change or it touches nothing. */
  const refused = async (who, query) => {
    try {
      return !(await runAs(db, who, (tx) => tx.query(query))).affectedRows
    } catch {
      return true
    }
  }

  before(async () => {
    db = await createOldDatabase()
    for (const { sql } of MIGRATIONS) await db.exec(sql)
  })

  after(() => db.close())

  for (const { name, sql } of MIGRATIONS) {
    test(`${name} can be run twice`, () => db.exec(sql))
  }

  test('certificates are private to their owner and admins', async () => {
    const all = 'select * from certificates'
    assert.equal((await rows(VISITOR, all)).length, 0)
    assert.equal((await rows(signedIn(USERS.asha), all)).length, 1)
    assert.equal((await rows(signedIn(USERS.bina), all)).length, 0)
    assert.equal((await rows(signedIn(USERS.admin), all)).length, 1)
  })

  test('certificates issued before the migration received their name', async () => {
    assert.equal((await db.query('select student_name from certificates')).rows[0].student_name, 'Student Asha')
  })

  test('students cannot rename certificates, become admin or enroll without paying', async () => {
    assert.ok(await refused(signedIn(USERS.asha), `update certificates set student_name = 'Fake'`))
    assert.ok(await refused(signedIn(USERS.bina), `update profiles set role = 'admin' where id = '${USERS.bina}'`))
    assert.ok(await refused(signedIn(USERS.bina), `insert into enrollments (user_id, cohort_id) values ('${USERS.bina}', 'rtos-august-2026')`))
    assert.equal((await db.query(`select role from profiles where id = '${USERS.bina}'`)).rows[0].role, 'student')
  })

  test('visitors and students cannot read waitlist emails or the student counter', async () => {
    await db.query(`insert into course_waitlist (email, course_id) values ('person@example.test', 'vfd-motor-drives')`)
    for (const who of [VISITOR, signedIn(USERS.asha)]) {
      assert.equal((await rows(who, 'select * from course_waitlist').catch(() => [])).length, 0)
      await assert.rejects(rows(who, `select roadmap_student_count('iot-engineer')`))
    }
  })

  test('only the made-up original prices are cleared', async () => {
    await db.exec(`
      update courses set original_price = 4999 where id = 'esp32-iot-fundamentals';
      update courses set original_price = 3500 where id = 'plc-industrial-automation';`)
    await db.exec(MIGRATIONS.find(({ name }) => name.includes('unproven_prices')).sql)
    const { rows: prices } = await db.query('select id, original_price from courses where original_price is not null')
    assert.deepEqual(prices, [{ id: 'plc-industrial-automation', original_price: 3500 }])
  })

  test('the setup file refuses to wipe a database that has users', async () => {
    await assert.rejects(db.exec(SCHEMA), /Stopped/)
    await db.exec('rollback')
    assert.equal((await db.query('select 1 from profiles')).rows.length, 4)
  })
})
