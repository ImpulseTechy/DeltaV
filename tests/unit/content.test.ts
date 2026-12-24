import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { skillsRegistry } from '@/data/skills/registry'
import { CATALOG, FEATURED_SLUGS, getCatalogCourse } from '@/lib/data/catalog'
import { ROADMAPS, getRoadmap } from '@/lib/roadmaps/data'
import { usableResources } from '@/lib/roadmaps/resources'
import { SITE_URL, pageMetadata, shorten } from '@/lib/site'

test('every course has its own address and the featured ones exist', () => {
  assert.equal(new Set(CATALOG.map((c) => c.slug)).size, CATALOG.length)
  for (const slug of FEATURED_SLUGS) assert.ok(getCatalogCourse(slug), slug)
})

test('every roadmap topic and link points at a real topic', () => {
  for (const [slug, roadmap] of Object.entries(ROADMAPS)) {
    for (const id of roadmap.skills) assert.ok(skillsRegistry[id], `${slug}: ${id}`)
    for (const { source, target } of roadmap.connections) {
      assert.ok(roadmap.skills.includes(source) && roadmap.skills.includes(target), `${slug}: ${source} to ${target}`)
    }
  }
})

test('getRoadmap ignores made-up names', () => {
  for (const slug of ['nope', '__proto__', 'constructor', null, 7]) assert.equal(getRoadmap(slug), null)
})

test('resources without a real link are hidden', () => {
  const book = { id: 'b', title: 'Book' }
  const shown = usableResources({
    books: [{ ...book, url: '#' }, book, { ...book, url: 'javascript:alert(1)' }, { ...book, url: 'https://example.org/book' }],
    exercises: [{ id: 'e', title: 'Exercise' }],
  })
  assert.deepEqual(shown.books.map((b) => b.url), ['https://example.org/book'])
  assert.equal(shown.exercises.length, 1)
  assert.deepEqual(usableResources(undefined).videos, [])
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
