// A throwaway Postgres that runs inside Node, set up the same way as the Supabase project.
import { readFileSync, readdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'

const root = new URL('../../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')

export const USERS = {
  admin: '00000000-0000-4000-8000-00000000000a',
  asha: '00000000-0000-4000-8000-000000000001',
  bina: '00000000-0000-4000-8000-000000000002',
  chitra: '00000000-0000-4000-8000-000000000003',
}

// PGlite has this extension's functions built in already.
export const SCHEMA = read('supabase_schema.sql').replace('create extension if not exists "uuid-ossp";', '')
export const MIGRATIONS = readdirSync(new URL('supabase/migrations/', root))
  .filter((file) => file.endsWith('.sql'))
  .sort()
  .map((name) => ({ name, sql: read(`supabase/migrations/${name}`) }))

// The parts of Supabase that the schema relies on: roles, auth.users, auth.uid().
const SUPABASE = `
  create role anon;
  create role authenticated;
  create role service_role bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as
    $$ select (nullif(current_setting('request.jwt.claims', true), '')::json ->> 'sub')::uuid $$;
  create function auth.role() returns text language sql stable as
    $$ select nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role' $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`

/** The original schema with four people and one certificate from before the migrations. */
export async function createOldDatabase() {
  const db = new PGlite()
  await db.exec(SUPABASE)
  await db.exec(SCHEMA)
  const names = { admin: 'Admin', asha: 'Student Asha', bina: 'Student Bina', chitra: 'Student Chitra' }
  for (const [key, id] of Object.entries(USERS)) {
    await db.query('insert into auth.users values ($1, $2, $3)', [id, `${key}@example.test`, { name: names[key] }])
  }
  await db.exec(`
    update profiles set role = 'admin' where id = '${USERS.admin}';
    insert into enrollments (id, user_id, cohort_id)
      values ('10000000-0000-4000-8000-000000000001', '${USERS.asha}', 'rtos-august-2026');
    insert into certificates (user_id, enrollment_id, cohort_id, cert_id, pdf_url)
      values ('${USERS.asha}', '10000000-0000-4000-8000-000000000001', 'rtos-august-2026', 'DV-2026-OLDONE', 'x');
  `)
  return db
}

export async function createDatabase() {
  const db = await createOldDatabase()
  for (const { sql } of MIGRATIONS) await db.exec(sql)
  return db
}

/** Runs queries as a visitor, a signed-in user or the server, so row level security applies. */
export function runAs(db, claims, work) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(claims)])
    await tx.exec(`set local role ${claims.role}`)
    return work(tx)
  })
}

export const VISITOR = { role: 'anon' }
export const signedIn = (id) => ({ role: 'authenticated', sub: id })
