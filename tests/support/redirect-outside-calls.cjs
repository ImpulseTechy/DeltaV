/* eslint-disable @typescript-eslint/no-require-imports -- loaded with node --require */
// Loaded into the Next.js server during tests: calls to Supabase, Razorpay and Resend go to
// fake-services.mjs, and any other outside call is refused. No test can reach a real service.
const http = require('node:http')
const https = require('node:https')

const FAKE = { host: '127.0.0.1', port: 54399 }
const PATHS = { 'test-ref.supabase.co': '', 'api.resend.com': '/resend' }

const realFetch = globalThis.fetch
globalThis.fetch = (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input)
  if (['127.0.0.1', 'localhost'].includes(url.hostname)) return realFetch(input, init)
  const prefix = PATHS[url.hostname]
  if (prefix === undefined) return Promise.reject(new Error(`Test blocked an outside call to ${url.hostname}`))
  const target = `http://${FAKE.host}:${FAKE.port}${prefix}${url.pathname}${url.search}`
  return input instanceof Request ? realFetch(new Request(target, input), init) : realFetch(target, init)
}

// The Razorpay package uses https.request instead of fetch.
const realRequest = https.request
https.request = function (options, ...rest) {
  const host = String(options?.hostname ?? options?.host ?? '')
  if (!host.endsWith('razorpay.com')) return realRequest.call(this, options, ...rest)
  return http.request({
    ...options, protocol: 'http:', hostname: FAKE.host, ...FAKE,
    agent: undefined, agents: undefined, path: `/razorpay${options.path}`,
  }, ...rest)
}
