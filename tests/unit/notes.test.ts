import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PDFDocument } from 'pdf-lib'
import { NOTES_IDS, getNotes } from '@/lib/notes/notes'
import { notesPdf } from '@/lib/notes/pdf'
import { roadmapsOf } from '@/lib/roadmaps/data'

// notesPdf throws when a letter is missing from its fonts, so this also protects new key points.
test('every roadmap has notes that fit in a few pages', async () => {
  assert.deepEqual([...NOTES_IDS].sort(), [...roadmapsOf('job'), ...roadmapsOf('skill')].map((r) => r.id).sort())
  for (const id of NOTES_IDS) {
    const pdf = await PDFDocument.load(await notesPdf(id, getNotes(id)!))
    assert.ok(pdf.getPageCount() >= 2 && pdf.getPageCount() <= 5, `${id}: ${pdf.getPageCount()} pages`)
  }
  assert.equal(getNotes('eee-automation'), null)
})
