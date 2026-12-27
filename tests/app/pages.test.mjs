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
  for (const path of ['/auth', '/admin', '/dashboard']) assert.ok(!paths.includes(path), path)
})

test('a course is only advertised as open while a batch is open', async () => {
  // The batches in the setup file ended in September 2026.
  const paths = (await sitemapPaths()).filter((path) => path.startsWith('/courses/'))
  assert.ok(paths.length >= 6)
  for (const path of ['/courses', ...paths]) {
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
    assert.doesNotMatch(await text(`/courses/${slug}`), /\bsyllabus\b|Core concepts and environment setup|6 yrs industry|Hands-on Projects/i, slug)
  }
  assert.match(await text('/courses/esp32-iot-fundamentals'), /\bsyllabus\b/i)
  const workshop = await text('/workshops/robotics-embedded')
  assert.match(workshop, /MicroPython & Hardware Control|MicroPython &amp; Hardware Control/)
  assert.doesNotMatch(workshop, /15\+ workshops|4\.7\/5|day agenda/i)
  assert.match(await text('/workshops/iot-esp32'), /day agenda/i)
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
  for (const path of ['/courses/nope', '/courses/constructor', '/workshops/nope', '/workshops/constructor', '/roadmaps/nope', '/topics/nope', '/topics/constructor', '/interview-questions/nope', '/verify/DV-2026-NOTREAL']) {
    const { status, html } = await get(path)
    assert.ok(status === 404 || /Certificate Not Found/.test(html), `${path}: ${status}`)
  }
  for (const [from, to] of [['/roadmaps/ece-core/op-amps', 'electronics-engineer'], ['/roadmaps/embedded-iot', 'embedded-systems-engineer']]) {
    assert.match((await get(from)).location, new RegExp(`/roadmaps/${to}$`))
  }
})

test('a roadmap can be read from top to bottom without JavaScript', async () => {
  const page = await text('/roadmaps/iot-engineer')
  const found = ['Sign in to start', 'Make a small board', 'Connect with Wi-Fi first', 'Pick one.', 'Learn the idea, then one platform', 'Finish line'].map((part) => page.indexOf(part))
  assert.ok(found.every((at, i) => at > (found[i - 1] ?? -1)), String(found))
})

test('roadmaps are listed by job and by skill, and lead to each other', async () => {
  const index = await text('/roadmaps')
  const found = ['Roadmaps by job', 'Automation Engineer', 'Roadmaps by skill', 'PLC Programming'].map((part) => index.indexOf(part))
  assert.ok(found.every((at, i) => at > (found[i - 1] ?? -1)), String(found))
  assert.doesNotMatch(index, /EEE Industrial Automation/)
  assert.match((await get('/roadmaps/eee-automation')).html, /newer path for this job/)

  const job = await get('/roadmaps/automation-engineer')
  assert.match(job.html, /Know the job first/)
  assert.match(job.html, /href="\/roadmaps\/plc"/)
  const skill = await get('/roadmaps/plc')
  assert.match(skill.html, /Jobs that need this skill/)
  for (const part of [/PLWfRiPDihlvO5EOtyE9vqKS8DB3Gwpy_1/, /W\. Bolton, 6th edition/, /only from Siemens/]) assert.match(skill.html, part)
  // Students without hardware are sent to the lab, but only where it has exercises for them.
  for (const page of [job, skill]) assert.match(page.html, /Practise in DeltaV Lab/)
  assert.doesNotMatch((await get('/roadmaps/vlsi-engineer')).html, /Practise in DeltaV Lab/)
  assert.match(skill.html, /href="\/roadmaps\/automation-engineer"/)
  assert.match((await get('/sitemap.xml')).html, /\/roadmaps\/plc</)
})

test('ECE and EEE students see their own matches first, and still see every job', async () => {
  assert.match((await get('/')).html, /href="\/roadmaps\?branch=ece"/)
  const order = async (branch, titles) => {
    const page = await text(`/roadmaps?branch=${branch}`)
    const found = titles.map((title) => page.indexOf(title))
    assert.ok(found.every((at, i) => at > (found[i - 1] ?? -1)), `${branch}: ${found}`)
  }
  await order('ece', ['Best match for ECE', 'Electronics Engineer', 'VLSI Engineer', 'More jobs', 'Automation Engineer', 'PLC Programming'])
  await order('eee', ['Best match for EEE', 'Automation Engineer', 'Robotics Engineer', 'More jobs', 'VLSI Engineer', 'PLC Programming'])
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

test('search engines get one clear title, description and heading per page', async () => {
  const seen = { title: new Map(), description: new Map() }
  for (const path of await sitemapPaths()) {
    const { html } = await get(path)
    const found = {
      title: html.match(/<title>(.*?)<\/title>/)?.[1].replaceAll('&amp;', '&'),
      description: html.match(/<meta name="description" content="(.*?)"/)?.[1].replaceAll('&amp;', '&'),
    }
    assert.ok(found.title?.length <= 65, `${path}: "${found.title}"`)
    assert.ok(found.description?.length >= 65 && found.description.length <= 165, `${path}: "${found.description}"`)
    for (const [kind, value] of Object.entries(found)) {
      assert.equal(seen[kind].get(value), undefined, `${path} has the ${kind} of ${seen[kind].get(value)}`)
      seen[kind].set(value, path)
    }
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${path}: headings`)
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
      assert.equal(JSON.parse(json)['@context'], 'https://schema.org', path)
    }
  }
})

test('projects are linked from their roadmaps, and each has its test sheet and program or code', async () => {
  for (const roadmap of ['plc', 'automation-engineer']) {
    const { html } = await get(`/roadmaps/${roadmap}`)
    for (const id of ['motor-starter', 'packing-conveyor', 'two-pump-tank', 'filling-station']) assert.match(html, new RegExp(`href="/projects/${id}"`), roadmap)
  }
  assert.match((await get('/roadmaps/iot-engineer')).html, /href="\/projects\/secure-node"/)
  const ids = [...new Set([...(await get('/projects')).html.matchAll(/href="\/projects\/([\w-]+)"/g)].map((m) => m[1]))]
  assert.equal(ids.length, 28)
  for (const id of ids) {
    const { status, html } = await get(`/projects/${id}`)
    assert.equal(status, 200, id)
    assert.match(html, /Test it/, id)
  }
  const code = await text('/projects/async-fifo')
  assert.match(code, /wgray_r2/)
  assert.match(code, /How we checked this project/)
  const page = await text('/projects/two-pump-tank')
  assert.match(page, /LevelRaw/)
  assert.match(page, /BoostDelay/)
  assert.match((await get('/sitemap.xml')).html, /\/projects\/filling-station</)
  for (const path of ['/projects/nope', '/projects/constructor']) assert.equal((await get(path)).status, 404, path)
})

test('topics are linked from their roadmap, and AI tools get a description of the site', async () => {
  const roadmap = await get('/roadmaps/iot-engineer')
  assert.match(roadmap.html, /href="\/topics\/mqtt"/)
  assert.match(roadmap.html, /"@type":"BreadcrumbList"/)
  assert.match((await get('/topics/mqtt')).html, /href="\/roadmaps\/iot-engineer"/)
  const llms = await get('/llms.txt')
  assert.equal(llms.status, 200)
  assert.match(llms.html, /\(https:\/\/www\.deltav\.in\/interview-questions\/vlsi\)/)
  assert.doesNotMatch(llms.html, /undefined|\[object/)
})

test('share images are drawn', async () => {
  const image = await get('/og?title=IoT%20with%20ESP32&type=course')
  assert.equal(image.status, 200)
  assert.equal(image.bytes.subarray(1, 4).toString(), 'PNG')
})

test('each job ends with what to do before applying, and every link works', async () => {
  for (const [slug, count] of [['vlsi-engineer', 5], ['plc', 4], ['eee-automation', 3]]) {
    const { html } = await get(`/roadmaps/${slug}`)
    const list = html.slice(html.indexOf('Finish line')).match(/<ol[\s\S]*?<\/ol>/)[0]
    const links = [...list.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
    assert.equal(links.length, count, slug)
    for (const path of links) assert.equal((await get(path)).status, 200, path)
  }
})

test('the mentors page explains the call, and either shows the calendar or says that booking opens soon', async () => {
  const { html } = await get('/mentors')
  const page = visibleText(html)
  for (const words of ['free 20-minute call', 'Free for the first 16 students', 'Not covered: GATE', 'not a job guarantee', 'English, Hindi and Marathi', 'you get another slot']) assert.ok(page.includes(words), words)
  const calendar = html.match(/<iframe[^>]*src="(.*?)"/)?.[1]
  if (calendar) assert.match(calendar, /^https:\/\/calendly\.com\/[\w-]+(\/[\w-]+)?\?/)
  assert.equal(page.includes('Booking opens soon'), !calendar)
  assert.equal(html.includes('href="#pick-a-time"'), !!calendar, 'the button needs a calendar to go to')
  const home = (await get('/')).html
  assert.match(home, /<a[^>]*href="\/mentors"[^>]*>Book a free call</, 'the home page has a clear button to the call')
  assert.match(home.match(/<header[\s\S]*?<\/header>/)[0], /href="\/mentors"/, 'the top menu links to the mentors page')
  assert.match(html, /alt="Yogesh Bawane soldering/)
  assert.equal((await get('/mentors/yogesh-bawane.webp')).status, 200)
})

test('short notes are free to read and to save as PDF', async () => {
  const { html } = await get('/notes')
  const slugs = [...new Set([...html.matchAll(/href="\/notes\/([\w-]+)"/g)].map((m) => m[1]))]
  assert.equal(slugs.length, 10)
  assert.match(await text('/notes/embedded-systems-engineer'), /115,?200 baud/)
  for (const slug of slugs) {
    const { status, headers, html: file } = await get(`/notes/${slug}/pdf`)
    assert.equal(status, 200, slug)
    assert.equal(headers['content-type'], 'application/pdf')
    assert.match(headers['content-disposition'], new RegExp(`DeltaV-notes-${slug}.pdf`))
    assert.ok(file.startsWith('%PDF-'), slug)
  }
  for (const path of ['/notes/nope', '/notes/constructor', '/notes/eee-automation', '/notes/nope/pdf']) assert.equal((await get(path)).status, 404, path)
})

test('the quiz page works without an account, and is linked where students choose', async () => {
  assert.match(await text('/find-your-roadmap'), /Question 1 of 5/)
  for (const path of ['/', '/roadmaps']) assert.match((await get(path)).html, /href="\/find-your-roadmap"/, path)
})
