import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { before, test } from 'node:test'
import { USERS } from '../support/database.mjs'
import { control, request, resetServices, sql, visibleText } from '../support/app.mjs'

const { admin, asha, bina, chitra } = USERS
const get = (path, user) => request('GET', path, { user })
const rename = (user, name) => sql(`update profiles set full_name = '${name}', name = '${name}' where id = '${user}'`)

before(async () => {
  await resetServices()
  await sql(`update profiles set onboarded = true where id in ('${admin}', '${asha}')`)
})

test('only admins can open the admin panel', async () => {
  assert.match((await get('/admin')).location, /\/auth/)
  assert.match((await get('/admin', bina)).location, /\/dashboard$/)
  const page = await get('/admin', admin)
  assert.equal(page.status, 200)
  for (const path of ['/admin/courses', '/admin/cohorts', '/admin/users', '/admin/waitlist', '/admin/payments', '/admin/certificates', '/admin/workshop-bookings']) {
    assert.equal((await get(path, admin)).status, 200, path)
  }
  for (const resource of ['users', 'waitlist', 'certificates']) {
    assert.equal((await get(`/api/admin/data?resource=${resource}`, asha)).status, 403, resource)
    assert.equal((await get(`/api/admin/data?resource=${resource}`, admin)).status, 200, resource)
  }
})

test('new students finish onboarding first', async () => {
  assert.match((await get('/dashboard', bina)).location, /\/onboarding/)
  await sql(`update profiles set onboarded = true where id = '${bina}'`)
  assert.equal((await get('/dashboard', bina)).status, 200)
  assert.equal((await get('/dashboard/profile', bina)).status, 200)
  // Someone with no course sees roadmap progress and where to start, not course counters.
  const dashboard = visibleText((await get('/dashboard', bina)).html)
  assert.match(dashboard, /Roadmaps Started/)
  assert.doesNotMatch(dashboard, /Courses Enrolled/)
  assert.match((await get('/dashboard/courses', bina)).html, /Start a Roadmap/)
})

test('opening roadmap topics needs an account, but anyone can see the path', async () => {
  const button = async (user) => visibleText((await get('/roadmaps/iot-engineer', user)).html)
  const guest = await button()
  assert.match(guest, /Sign in to start/)
  assert.match(guest, /Sign in free to open the topics/)
  assert.match(guest, /Stage 1/, 'search engines and visitors still see the stages')
  assert.doesNotMatch(await button(bina), /Sign in to start/)
  assert.match(visibleText((await get('/auth?next=/roadmaps/iot-engineer')).html), /Sign in to open your roadmap/)
})

test('the welcome form asks two things, can be skipped, and its answers lead to suggestions', async () => {
  assert.match((await get('/onboarding?next=/roadmaps/plc')).location, /\/auth\?next=%2Froadmaps%2Fplc$/)
  const { html } = await get('/onboarding', chitra)
  assert.equal(html.match(/<select/g).length, 2)
  assert.doesNotMatch(html, /<input|required/)
  assert.match(html, /Skip for now/)

  const list = async () => visibleText((await get('/roadmaps', bina)).html)
  assert.match(await list(), /Tell us your branch and year/)
  await sql(`update profiles set branch = 'EEE', year = '3rd Year' where id = '${bina}'`)
  const picked = await list()
  assert.match(picked, /Picked for you: EEE, 3rd Year/)
  assert.match(picked, /finish one good project before placements start/)
  assert.match(picked, /Best match for EEE/)
  assert.doesNotMatch(visibleText((await get('/roadmaps')).html), /Picked for you|Tell us your branch/)
})

test('certificates keep the name they were issued with', async () => {
  const [{ id: enrollmentId }] = await sql(`insert into enrollments (user_id, cohort_id) values ('${bina}', 'plc-august-2026') returning id`)
  const issue = (user) => request('POST', '/api/admin/certificates/issue', { user, body: { enrollmentId } })
  assert.equal((await issue(bina)).status, 403)
  const issued = await issue(admin)
  assert.equal(issued.status, 200)
  const id = issued.json.certificate.cert_id

  await rename(bina, 'Someone Else')
  const page = await get(`/verify/${id}`)
  assert.match(page.html, /Student Bina/)
  assert.doesNotMatch(page.html, /Someone Else/)
  assert.match(page.html, /<meta name="robots" content="noindex"/, 'student names stay out of search engines')

  assert.match((await get('/verify/DV-2026-OLDONE')).html, /Student Asha/)
  assert.match((await get('/verify?id=dv-2026-oldone')).location, /\/verify\/DV-2026-OLDONE$/)
})

test('certificates print long and accented names, and explain names they cannot print', async () => {
  const [{ id: enrollmentId }] = await sql(`insert into enrollments (user_id, cohort_id) values ('${chitra}', 'plc-august-2026') returning id`)
  const issueTo = async (name) => {
    await sql(`delete from certificates where user_id = '${chitra}'`)
    await rename(chitra, name)
    return request('POST', '/api/admin/certificates/issue', { user: admin, body: { enrollmentId } })
  }
  for (const name of ['Venkata Naga Satya Sai Lakshmi Narasimha Subrahmanyam Chandrasekhar Rao Yadav', 'Ārjun Śarmā']) {
    const pdf = await get(`/api/certificates/${(await issueTo(name)).json.certificate.cert_id}/pdf`)
    assert.equal(pdf.status, 200)
    assert.equal(pdf.bytes.subarray(0, 4).toString(), '%PDF')
  }
  const hindi = await issueTo('योगेश')
  assert.equal(hindi.status, 409)
  assert.match(hindi.json.error, /English letters/)

  await sql(`update certificates set student_name = 'योगेश' where cert_id = 'DV-2026-OLDONE'`)
  assert.equal((await get('/api/certificates/DV-2026-OLDONE/pdf')).status, 422)
})

test('class times are shown in Indian time', async () => {
  await sql(`insert into course_sessions (cohort_id, title, start_time)
    values ('plc-august-2026', 'Live PLC', (current_date + 3) + time '14:30' at time zone 'UTC')`)
  for (const path of ['/dashboard', '/dashboard/courses/plc-industrial-automation']) {
    assert.match(visibleText((await get(path, bina)).html), /8:00 pm IST/i, path)
  }
})

test('roadmap progress is saved, imported and shown', async () => {
  const save = (body) => request('POST', '/api/roadmaps/progress', { user: asha, body: { roadmapSlug: 'iot-engineer', status: 'done', ...body } })
  assert.equal((await save({ nodeId: 'nope' })).status, 400)
  assert.equal((await save({ nodeId: 'x', roadmapSlug: '__proto__' })).status, 400)

  const [first, second, third] = JSON.parse(readFileSync('src/data/roadmaps/iot-engineer.json', 'utf8')).stages[0].topics
  assert.equal((await save({ nodeId: first })).status, 200)
  const imported = await request('POST', '/api/roadmaps/progress/bulk-import', {
    user: asha, body: { roadmapSlug: 'iot-engineer', progress: { [first]: 'in_progress', [second]: 'done', [third]: 'in_progress', junk: 'done' } },
  })
  assert.equal(imported.status, 200)
  const saved = await sql(`select node_id, status from roadmap_progress where user_id = '${asha}'`)
  assert.deepEqual(Object.fromEntries(saved.map((r) => [r.node_id, r.status])), { [first]: 'done', [second]: 'done', [third]: 'in_progress' })
  assert.match(visibleText((await get('/dashboard', asha)).html), /IoT Engineer 2 \/ \d+ steps done/)
})

test('a topic finished in one roadmap counts in every roadmap that has it', async () => {
  const save = (roadmapSlug, status) => request('POST', '/api/roadmaps/progress', { user: bina, body: { roadmapSlug, nodeId: 'ladder-logic', status } })
  const done = async (slug) => Number(visibleText((await get(`/roadmaps/${slug}`, bina)).html).match(/(\d+) of \d+ steps done/)?.[1] ?? 0)
  const rows = () => sql(`select roadmap_slug, status from roadmap_progress where user_id = '${bina}' order by roadmap_slug`)

  assert.equal((await save('plc', 'done')).status, 200)
  assert.equal((await save('eee-automation', 'done')).status, 200)
  assert.equal(await done('plc'), 1)
  assert.equal(await done('automation-engineer'), 1)
  assert.match(visibleText((await get('/dashboard', bina)).html), /PLC Programming 1 \/ \d+ steps done/)

  // Unticking it in a third roadmap clears it everywhere, but never touches another student.
  await sql(`insert into roadmap_progress (user_id, roadmap_slug, node_id, status) values ('${asha}', 'plc', 'ladder-logic', 'done')`)
  assert.equal((await save('automation-engineer', 'in_progress')).status, 200)
  assert.deepEqual([...new Set((await rows()).map((r) => r.status))], ['in_progress'])
  assert.equal(await done('plc'), 0)
  assert.deepEqual(await sql(`select status from roadmap_progress where user_id = '${asha}' and node_id = 'ladder-logic'`), [{ status: 'done' }])
})

test('the waitlist keeps one row per person and reports failures', async () => {
  const join = (email, courseId = 'vfd-motor-drives') => request('POST', '/api/waitlist', { body: { email, courseId } })
  assert.equal((await join(' Person@Example.test ')).status, 200)
  assert.equal((await join('person@example.test')).status, 200)
  assert.deepEqual(await sql('select email from course_waitlist'), [{ email: 'person@example.test' }])
  assert.equal((await join('nope')).status, 400)
  await control({ failing: ['POST course_waitlist'] })
  assert.equal((await join('other@example.test')).status, 500)
  await control({ failing: [] })
})

test('night-before sheets and template downloads need an account', async () => {
  for (const slug of ['automation-engineer', 'electrical-maintenance-engineer', 'embedded-systems-engineer', 'iot-engineer', 'electronics-engineer', 'pcb-design-engineer', 'vlsi-engineer', 'robotics-engineer', 'computer-vision-engineer']) {
    const guest = (await get(`/night-before/${slug}`)).html
    assert.match(guest, new RegExp(`href="/auth\\?next=%2Fnight-before%2F${slug}"`))
    assert.doesNotMatch(guest, /Print or save/)
    const page = (await get(`/night-before/${slug}`, bina)).html
    assert.match(page, /Print or save/)
    assert.equal(page.match(/<figure/g).length, 3, slug)
  }
  assert.equal((await get('/night-before/plc')).status, 404)

  const files = { 'resume.docx': /^PK/, 'project-report.docx': /^PK/, 'README.md': /^# Project name/ }
  assert.doesNotMatch((await get('/templates')).html, /href="\/templates\//)
  for (const [file, start] of Object.entries(files)) {
    assert.match((await get(`/templates/${file}`)).location, /\/auth\?next=\/templates$/, file)
    assert.match((await get('/templates', bina)).html, new RegExp(`href="/templates/${file}"`))
    const download = await get(`/templates/${file}`, bina)
    assert.equal(download.status, 200, file)
    assert.match(download.html, start, file)
  }
  for (const file of ['nope.docx', 'constructor', '..%2Fjobs.ts']) assert.equal((await get(`/templates/${file}`, bina)).status, 404, file)
})
