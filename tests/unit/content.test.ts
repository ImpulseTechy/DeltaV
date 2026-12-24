import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { LINKS } from '@/data/skills/links'
import { TOPIC_FILES, TOPIC_IDS, getSkill } from '@/data/skills/registry'
import { CATALOG, FEATURED_SLUGS, getCatalogCourse } from '@/lib/data/catalog'
import { ROADMAPS, getRoadmap, roadmapSkills } from '@/lib/roadmaps/data'
import { SITE_URL, pageMetadata, shorten } from '@/lib/site'

test('every course has its own address and the featured ones exist', () => {
  assert.equal(new Set(CATALOG.map((c) => c.slug)).size, CATALOG.length)
  for (const slug of FEATURED_SLUGS) assert.ok(getCatalogCourse(slug), slug)
})

test('every roadmap uses topics that exist, and every topic is used', () => {
  for (const [slug, roadmap] of Object.entries(ROADMAPS)) {
    assert.equal(roadmap.id, slug)
    assert.equal(new Set(roadmap.skills).size, roadmap.skills.length, `${slug} repeats a topic`)
    assert.equal(roadmapSkills(roadmap).length, roadmap.skills.length)
    for (const { source, target } of roadmap.connections) {
      assert.ok(roadmap.skills.includes(source) && roadmap.skills.includes(target), `${slug}: ${source} to ${target}`)
    }
  }
  const used = new Set(Object.values(ROADMAPS).flatMap((r) => r.skills))
  assert.deepEqual(TOPIC_IDS.filter((id) => !used.has(id)), [])
})

test('every topic can be reached: no roadmap goes round in a circle', () => {
  for (const [slug, { skills, connections }] of Object.entries(ROADMAPS)) {
    const done = new Set<string>()
    for (let before = -1; before !== done.size;) {
      before = done.size
      for (const id of skills) {
        if (connections.every((c) => c.target !== id || done.has(c.source))) done.add(id)
      }
    }
    assert.deepEqual(skills.filter((id) => !done.has(id)), [], slug)
    // A topic joined to nothing would float beside the diagram.
    for (const id of skills) assert.ok(connections.some((c) => c.source === id || c.target === id), `${slug}: ${id}`)
  }
})

test('a topic written in two files would hide one of them', () => {
  assert.equal(Object.values(TOPIC_FILES).flatMap((file) => Object.keys(file)).length, TOPIC_IDS.length)
})

test('every topic has its own complete content', () => {
  const seen = new Map<string, string>()
  for (const id of TOPIC_IDS) {
    const topic = getSkill(id)!
    assert.ok(topic.hours >= 2 && topic.hours <= 60, `${id}: ${topic.hours} hours`)
    assert.ok(topic.learningOutcomes.length >= 3, `${id}: outcomes`)
    assert.ok(topic.keyPoints.length >= 4, `${id}: key points`)
    assert.ok(topic.exercises.length >= 2, `${id}: exercises`)
    assert.ok(topic.questions.length >= 2, `${id}: questions`)
    assert.ok(topic.resources.some((r) => r.kind !== 'lab'), `${id}: resources`)
    for (const { url } of topic.resources) assert.match(url, /^https:\/\//, id)
    assert.equal(new Set(topic.resources.map((r) => r.url)).size, topic.resources.length, `${id} repeats a link`)
    for (const text of [topic.description, topic.whyLearnThis, topic.project.description, ...topic.questions.map((q) => q.answer)]) {
      assert.ok(text.length > 30, `${id}: "${text}"`)
      assert.equal(seen.get(text), undefined, `${id} has the same text as ${seen.get(text)}`)
      seen.set(text, id)
    }
  }
})

test('every outside link is used once in the library', () => {
  const urls = Object.values(LINKS).map((l) => l.url)
  assert.equal(new Set(urls).size, urls.length)
})

test('getRoadmap ignores made-up names', () => {
  for (const slug of ['nope', '__proto__', 'constructor', null, 7]) assert.equal(getRoadmap(slug), null)
  assert.equal(getSkill('constructor'), undefined)
})

test('page details give search engines one address on the main domain', () => {
  const meta = pageMetadata({ title: 'Courses', description: 'x', path: '/courses' })
  assert.equal(meta.title, 'Courses | Delta V')
  assert.deepEqual(meta.alternates, { canonical: '/courses' })
  assert.equal(SITE_URL, 'https://www.deltav.in')
})

test('shorten cuts at a word', () => {
  assert.equal(shorten('Short text.'), 'Short text.')
  assert.equal(shorten('Build three real projects, then deploy', 28), 'Build three real projects…')
})

test('no generated sitemap file hides the live one', () => {
  for (const file of ['sitemap.xml', 'robots.txt']) assert.equal(existsSync(`public/${file}`), false)
})
