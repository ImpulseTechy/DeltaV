import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { JOBS } from '@/data/jobs'
import { LINKS } from '@/data/skills/links'
import { TOPIC_FILES, TOPIC_IDS, getSkill } from '@/data/skills/registry'
import { CATALOG } from '@/lib/data/catalog'
import { ROADMAPS, getRoadmap, jobsUsing, roadmapSkills, roadmapsOf } from '@/lib/roadmaps/data'
import { chosenBranch } from '@/lib/roadmaps/branch'
import { BRANCHES as PROFILE_BRANCHES, YEARS } from '@/lib/profile'
import { YEAR_TIPS, picksFor } from '@/lib/roadmaps/picks'
import { INTERVIEW_PAGES, TOPIC_FIELDS, interviewPage } from '@/lib/roadmaps/topicPages'
import { nextStep, roadmapSteps, studyHours } from '@/lib/roadmaps/steps'
import { SITE_URL, pageMetadata, shorten } from '@/lib/site'

test('every course has its own address', () => {
  assert.equal(new Set(CATALOG.map((c) => c.slug)).size, CATALOG.length)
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

test('skills and jobs point at each other', () => {
  for (const { id, stages } of Object.values(ROADMAPS)) {
    for (const { skill } of stages) if (skill) assert.equal(getRoadmap(skill)?.kind, 'skill', `${id} links to ${skill}`)
  }
  for (const { id, skills, learnFirst } of roadmapsOf('skill')) {
    assert.ok(jobsUsing(id).length > 0, `no job uses ${id}`)
    // Each job must share topics with the skill, or finishing one would not count in the other.
    for (const job of jobsUsing(id)) assert.ok(job.skills.some((topic) => skills.includes(topic)), `${job.id} and ${id}`)
    for (const topic of learnFirst ?? []) assert.ok(getSkill(topic) && !skills.includes(topic), `${id}: ${topic}`)
  }
  for (const { id, learnWith } of Object.values(ROADMAPS)) {
    for (const { link } of learnWith ?? []) assert.ok(Object.hasOwn(LINKS, link), `${id}: ${link}`)
  }
  for (const [slug, job] of Object.entries(JOBS)) {
    assert.equal(getRoadmap(slug)?.kind, 'job', slug)
    assert.ok(job.sources.length > 0 && job.sources.every(({ url }) => url.startsWith('https://')), slug)
  }
})

test('both branches get a match for their subjects, and replaced roadmaps leave the lists but not the site', () => {
  for (const branch of ['ece', 'eee'] as const) assert.ok(roadmapsOf('job').filter((r) => r.bestFor.includes(branch)).length >= 3, branch)
  for (const roadmap of Object.values(ROADMAPS)) {
    assert.ok(roadmap.bestFor.every((b) => b === 'ece' || b === 'eee'), roadmap.id)
    assert.ok(roadmap.summary.length <= 70, `${roadmap.id}: summary fits one line`)
    if (roadmap.replacedBy) assert.ok(roadmapsOf(roadmap.kind).some((r) => r.id === roadmap.replacedBy), roadmap.id)
  }
  assert.ok(!roadmapsOf('job').some((r) => r.id === 'eee-automation') && getRoadmap('eee-automation'))
})

test('the address decides the branch, then the saved choice, then the profile', () => {
  assert.equal(chosenBranch('ece', 'eee', 'EEE'), 'ece')
  assert.equal(chosenBranch(undefined, 'all', 'EEE'), 'all')
  assert.equal(chosenBranch(['ece'], 'constructor', 'Electrical'), 'eee')
  assert.equal(chosenBranch(undefined, undefined, null), 'all')
  for (const branch of PROFILE_BRANCHES) assert.equal(chosenBranch(branch), { ECE: 'ece', Electronics: 'ece', EEE: 'eee', Electrical: 'eee' }[branch] ?? 'all')
})

test('going from top to bottom never meets a topic before the ones it builds on', () => {
  for (const [slug, { stages, skills, connections }] of Object.entries(ROADMAPS)) {
    for (const { source, target } of connections) {
      assert.ok(skills.indexOf(source) < skills.indexOf(target), `${slug}: ${target} comes before ${source}`)
      assert.ok(!stages.some((s) => s.pickOne?.includes(source)), `${slug}: ${target} needs ${source}, which a student may skip`)
    }
    for (const { title, goal, topics, pickOne } of stages) {
      assert.ok(goal.length > 10 && topics.length + (pickOne?.length ?? 0) > 0, `${slug}: ${title}`)
      assert.ok(!pickOne || pickOne.length > 1, `${slug}: ${title} offers no choice`)
    }
  }
})

test('the next step follows the page, and one option finishes a "pick one" group', () => {
  const roadmap = { stages: [
    { title: 'A', goal: 'a', topics: ['a1', 'a2'], pickOne: ['x', 'y'] },
    { title: 'B', goal: 'b', topics: ['b1'] },
  ] }
  const after = (...ids: string[]) => {
    const isDone = (id: string) => ids.includes(id)
    return [nextStep(roadmap, isDone), roadmapSteps(roadmap, isDone).done]
  }
  assert.deepEqual(after(), [['a1'], 0])
  assert.deepEqual(after('a2'), [['a1'], 1])
  assert.deepEqual(after('a1', 'a2'), [['x', 'y'], 2])
  assert.deepEqual(after('a1', 'a2', 'y'), [['b1'], 3])
  assert.deepEqual(after('a1', 'a2', 'x', 'y', 'b1'), [null, 4])
  assert.equal(roadmapSteps(roadmap, () => false).total, 4)
  assert.equal(studyHours(roadmap.stages, (id) => (id === 'x' ? 10 : 4)), 19)
})

test('every topic has a page in one field, and interview pages follow real roadmaps', () => {
  assert.deepEqual(TOPIC_FIELDS.flatMap((f) => f.topics.map((t) => t.id)).sort(), [...TOPIC_IDS].sort())
  const titles = TOPIC_IDS.map((id) => getSkill(id)!.title)
  assert.deepEqual(titles.filter((t, i) => titles.indexOf(t) !== i), [], 'two topics share a title')
  for (const slug of Object.keys(INTERVIEW_PAGES)) assert.ok(interviewPage(slug)!.count >= 20, slug)
  assert.equal(interviewPage('constructor'), null)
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

test('every branch and year in the welcome form gets a real suggestion', () => {
  for (const year of YEARS) assert.ok(YEAR_TIPS[year], year)
  for (const branch of PROFILE_BRANCHES) {
    const { jobs, skills } = picksFor(branch)
    assert.ok(jobs.length >= 3 && skills.length === 3, branch)
    for (const { id } of skills) {
      assert.equal(getSkill(id)!.difficulty, 'Beginner', id)
      assert.ok(jobs.some((job) => getRoadmap(job.id)!.skills.includes(id)), `${id} is not in a roadmap for ${branch}`)
    }
  }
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
