import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { before, test } from 'node:test'
import { USERS } from '../support/database.mjs'
import { addOpenBatch, request, resetServices, visibleText } from '../support/app.mjs'

const SITE = 'https://www.deltav.in'
const get = (path) => request('GET', path)
const text = async (path) => visibleText((await get(path)).html)
const sitemapPaths = async () => [...(await get('/sitemap.xml')).html.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => {
  assert.ok(m[1].startsWith(SITE), m[1])
  return m[1].slice(SITE.length) || '/'
})

before(resetServices)

test('every page in the sitemap opens, names itself as the main address, and shows no draft text', async () => {
  const paths = await sitemapPaths()
  assert.ok(paths.length > 25)
  const seen = new Map()
  for (const path of paths) {
    const { status, html } = await get(path)
    assert.equal(status, 200, path)
    assert.equal(html.match(/<link rel="canonical" href="(.*?)"/)?.[1], SITE + (path === '/' ? '' : path), path)
    assert.doesNotMatch(html, /noindex/, path)
    const description = html.match(/<meta name="description" content="(.*?)"/)?.[1] ?? ''
    assert.ok(description.length >= 40 && description.length <= 190, `${path}: ${description}`)
    assert.ok(!seen.has(description), `${path} and ${seen.get(description)} share a description`)
    seen.set(description, path)
    assert.doesNotMatch(visibleText(html), /PLACEHOLDER|XXXXX|lorem ipsum/i, path)
  }
})

test('private pages are kept out of search engines', async () => {
  assert.match((await get('/auth')).html, /noindex/)
  const robots = (await get('/robots.txt')).html
  assert.match(robots, /Disallow: \/admin/)
  assert.match(robots, new RegExp(`Sitemap: ${SITE}/sitemap.xml`))
  const paths = await sitemapPaths()
  for (const path of ['/auth', '/admin', '/dashboard', '/workshops']) assert.ok(!paths.includes(path), path)
})

test('a course is only advertised as open while a batch is open', async () => {
  // The batches in the setup file ended in September 2026.
  const paths = (await sitemapPaths()).filter((path) => path.startsWith('/courses/'))
  assert.ok(paths.length >= 6)
  for (const path of ['/', '/courses', ...paths]) {
    const { html } = await get(path)
    assert.match(visibleText(html), /Upcoming/, path)
    assert.doesNotMatch(html, /₹|"offers"|Admissions Open|Enroll Now|Secure payment/, `${path} sells nothing`)
  }

  await addOpenBatch('open-1')
  assert.match(await text('/courses'), /Admissions Open/)
  assert.match(await text('/courses/esp32-iot-fundamentals'), /Enroll Now — ₹1,999/)
})

test('courses without confirmed content do not borrow made-up content', async () => {
  for (const slug of ['cubesat-design-build', 'tinyml-edge-ai', 'embedded-systems-rtos']) {
    assert.doesNotMatch(await text(`/courses/${slug}`), /SYLLABUS|Core concepts and environment setup|6 yrs industry|Hands-on Projects/, slug)
  }
  assert.match(await text('/courses/esp32-iot-fundamentals'), /SYLLABUS/)
  const workshop = await text('/workshops/robotics-embedded')
  assert.match(workshop, /MicroPython & Hardware Control|MicroPython &amp; Hardware Control/)
  assert.doesNotMatch(workshop, /15\+ workshops|4\.7\/5|DAY AGENDA/)
})

test('courses made in the admin panel appear once published', async () => {
  const asAdmin = (method, path, body) => request(method, path, { user: USERS.admin, body })
  const course = { id: 'fpga-basics', title: 'FPGA Basics', description: 'Learn <b>FPGA</b> </script> design.', badge: 'ECE / FPGA', price: '1500', status: 'draft' }
  assert.equal((await asAdmin('POST', '/api/admin/courses', course)).status, 201)
  assert.equal((await get('/courses/fpga-basics')).status, 404)

  assert.equal((await asAdmin('PATCH', '/api/admin/courses/fpga-basics', { status: 'published' })).status, 200)
  const page = await get('/courses/fpga-basics')
  assert.equal(page.status, 200)
  assert.doesNotMatch(page.html, /<\/script> design/, 'the description cannot break out of its script tag')
  assert.match(await text('/courses'), /FPGA Basics/)
})

test('unknown pages are 404 and retired roadmaps redirect', async () => {
  for (const path of ['/courses/nope', '/courses/constructor', '/workshops/nope', '/workshops/constructor', '/roadmaps/nope', '/verify/DV-2026-NOTREAL']) {
    const { status, html } = await get(path)
    assert.ok(status === 404 || /Certificate Not Found/.test(html), `${path}: ${status}`)
  }
  for (const [from, to] of [['/roadmaps/ece-core/op-amps', 'electronics-engineer'], ['/roadmaps/embedded-iot', 'embedded-systems-engineer']]) {
    assert.match((await get(from)).location, new RegExp(`/roadmaps/${to}$`))
  }
})

test('a roadmap can be read from top to bottom without JavaScript', async () => {
  const page = await text('/roadmaps/iot-engineer')
  const found = ['Start: Electronics', 'Make a small board', 'Connect with Wi-Fi first', 'Pick one.', 'Learn the idea, then one platform', 'Finish line'].map((part) => page.indexOf(part))
  assert.ok(found.every((at, i) => at > (found[i - 1] ?? -1)), String(found))
})

test('a wrong address leads somewhere useful', async () => {
  const { status, html } = await get('/no-such-page')
  assert.equal(status, 404)
  assert.match(html, /href="\/roadmaps"/)
})

test('browser tabs and phones get the Delta V icon', async () => {
  const { html } = await get('/')
  for (const file of ['favicon.ico', 'icon.png', 'apple-icon.png']) {
    const href = html.match(new RegExp(`<link rel="(?:icon|apple-touch-icon)" href="(/${file}[^"]*)"`))?.[1]
    assert.ok(href, `${file} is not linked`)
    assert.deepEqual((await get(href.replaceAll('&amp;', '&'))).bytes, readFileSync(`src/app/${file}`))
  }
})

test('share images are drawn', async () => {
  const image = await get('/og?title=IoT%20with%20ESP32&type=course')
  assert.equal(image.status, 200)
  assert.equal(image.bytes.subarray(1, 4).toString(), 'PNG')
})
