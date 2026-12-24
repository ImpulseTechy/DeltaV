/**
 * Starts the fake services and the site, runs tests/app, then stops both.
 *   npm run test:app                       everything
 *   npm run test:app tests/app/refunds.test.mjs    one file
 */
import { spawn } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { APP_PORT, WEBHOOK_SECRET } from './support/app.mjs'
import { FAKE_PORT, FAKE_SERVICE_KEY, startFakeServices } from './support/fake-services.mjs'

const requested = process.argv.slice(2)
const files = requested.length ? requested : readdirSync('tests/app').filter((f) => f.endsWith('.test.mjs')).map((f) => `tests/app/${f}`)
const preload = new URL('./support/redirect-outside-calls.cjs', import.meta.url).pathname

const services = await startFakeServices()
let output = ''
const site = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', String(APP_PORT)], {
  stdio: ['ignore', 'pipe', 'pipe'],
  env: {
    ...process.env,
    NODE_OPTIONS: `--require "${decodeURIComponent(preload)}"`,
    NEXT_TELEMETRY_DISABLED: '1',
    TZ: 'UTC', // like Vercel
    NEXT_PUBLIC_SUPABASE_URL: 'https://test-ref.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon-test',
    SUPABASE_SERVICE_ROLE_KEY: FAKE_SERVICE_KEY,
    RAZORPAY_KEY_ID: 'rzp_test_x',
    NEXT_PUBLIC_RAZORPAY_KEY_ID: 'rzp_test_x',
    RAZORPAY_KEY_SECRET: 'test',
    RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
    RESEND_API_KEY: 're_test',
    GOOGLE_SHEET_WEBHOOK_URL: `http://127.0.0.1:${FAKE_PORT}/sheet`,
  },
})
for (const stream of [site.stdout, site.stderr]) stream.on('data', (chunk) => (output += chunk))

async function waitForSite() {
  for (let i = 0; i < 120; i++) {
    if (site.exitCode !== null) throw new Error('The site stopped while starting')
    const ready = await fetch(`http://localhost:${APP_PORT}/terms`).then((r) => r.ok, () => false)
    if (ready) return
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error('The site did not start within a minute')
}

let code = 1
try {
  await waitForSite()
  // One file at a time: they share the database, which each file resets first.
  const tests = spawn(process.execPath, ['--test', '--test-concurrency=1', ...files], { stdio: 'inherit' })
  code = await new Promise((resolve) => tests.on('exit', (status) => resolve(status ?? 1)))
} catch (error) {
  console.error(error.message)
}
if (code) console.error(`\nLast lines from the site:\n${output.split('\n').slice(-60).join('\n')}`)
site.kill()
services.closeAllConnections()
services.close()
process.exit(code)
