import assert from 'node:assert/strict'
import { test } from 'node:test'
import { QUIZ, QUIZ_JOBS, quizResult } from '@/lib/roadmaps/quiz'
import { roadmapsOf } from '@/lib/roadmaps/data'

test('the quiz knows every job, and each one can come first', () => {
  assert.deepEqual([...QUIZ_JOBS].sort(), roadmapsOf('job').map((r) => r.id).sort())
  let ways: number[][] = [[]]
  for (const { choices } of QUIZ) ways = ways.flatMap((way) => choices.map((_, i) => [...way, i]))
  const first: Record<string, number> = {}, shown: Record<string, number> = {}
  for (const way of ways) {
    const [a, b] = quizResult(way)
    assert.ok(a.id !== b.id && b.points > 0 && a.because.length > 0 && b.because.length > 0, String(way))
    first[a.id] = (first[a.id] ?? 0) + 1
    for (const { id } of [a, b]) shown[id] = (shown[id] ?? 0) + 1
  }
  for (const id of QUIZ_JOBS) {
    assert.ok((first[id] ?? 0) >= ways.length * 0.04, `${id} is first in only ${first[id]} of ${ways.length}`)
    assert.ok(shown[id] <= ways.length * 0.45, `${id} is shown too often: ${shown[id]} of ${ways.length}`)
  }
})

test('clear wishes lead to the right job', () => {
  const answer = (...texts: string[]) => quizResult(QUIZ.map(({ choices }, i) => choices.findIndex(({ text }) => text.startsWith(texts[i])))).map(({ id }) => id)
  assert.equal(answer('Making a factory', 'Some', 'In factories', 'Only', 'Seeing')[0], 'automation-engineer')
  assert.equal(answer('Keeping the motors', 'As little', 'In factories', 'My college', 'Finding')[0], 'electrical-maintenance-engineer')
  assert.equal(answer('Building the inside', 'Most', 'At a computer', 'Only', 'Making')[0], 'vlsi-engineer')
  assert.deepEqual(answer('Designing', 'As little', 'In a lab', 'My college', 'Finding')[0], 'electronics-engineer')
  assert.equal(answer('Designing', 'As little', 'At a computer', 'Only', 'Making')[0], 'pcb-design-engineer')
  assert.equal(answer('Writing', 'Most', 'In a lab', 'A small', 'Finding')[0], 'embedded-systems-engineer')
  assert.equal(answer('Writing', 'Most', 'At a computer', 'A small', 'Building an app')[0], 'iot-engineer')
  assert.equal(answer('Teaching', 'Most', 'At a computer', 'Only', 'Working')[0], 'computer-vision-engineer')
  assert.equal(answer('Teaching', 'Some', 'In a lab', 'A small', 'Seeing')[0], 'robotics-engineer')
})
