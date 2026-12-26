import type { LabId } from '@/data/skills/lab'
import type { LinkId } from '@/data/skills/links'
import type { SkillDifficulty } from '@/types/skills'

type Brief = {
  title: string
  /** The roadmap it belongs to, for the list and the way back. */
  roadmap: string
  level: SkillDifficulty
  hours: number
  /** One line for lists. */
  summary: string
  /** What it must do, the way a customer would ask for it. */
  must: string[]
  steps: string[]
  /** The acceptance test. */
  tests: [action: string, result: string][]
  mistakes: string[]
  extra: string
  resume: string
  qa: [question: string, answer: string][]
  topics: string[]
}

/** One wire or HMI tag. `address` is an example in the Siemens style. */
export type IoPoint = [tag: string, address: string, device: string, meaning: string]

export type PlcProject = Brief & {
  inputs: IoPoint[]
  outputs: IoPoint[]
  /**
   * A working answer in Structured Text (IEC 61131-3), using the tags above. tests/unit/projects.test.ts
   * runs every line of the test sheet against it.
   */
  program: string
  lab: LabId[]
}

/** The first column names the row. */
export type Table = { name: string; columns: string[]; rows: string[][]; note?: string }
export type Code = { name: string; about: string; source: string }

export type MakerProject = Brief & {
  parts: [part: string, note: string][]
  /** Software and pages to open first. */
  tools: LinkId[]
  warning?: string
  /** Wiring and worked-out values. */
  tables: Table[]
  code?: Code[]
  /** What we ran ourselves and what we did not. Shown to the student, so keep it true. */
  checked: string
}

export type Project = PlcProject | MakerProject
export const isPlc = (project: Project): project is PlcProject => 'program' in project
