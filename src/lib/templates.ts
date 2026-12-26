import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const folder = join(process.cwd(), 'src/data/templates')

/** Files that students can download after they sign in. */
export const TEMPLATES = {
  'resume.docx': { title: 'Resume', about: 'One page for a fresher, with projects first. Word or Google Docs.', type: WORD, read: () => readFile(join(folder, 'resume.docx')) },
  'project-report.docx': { title: 'Project report', about: 'Chapters, tables and a hint for each part. Word or Google Docs.', type: WORD, read: () => readFile(join(folder, 'project-report.docx')) },
  'README.md': { title: 'GitHub README', about: 'The page people see when they open your project on GitHub.', type: 'text/markdown; charset=utf-8', read: () => readFile(join(folder, 'README.md')) },
}

export type TemplateName = keyof typeof TEMPLATES
