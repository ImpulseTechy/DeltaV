import { SHEETS } from '@/data/sheets'
import { getSkill } from '@/data/skills/registry'
import { INTERVIEW_PAGES } from '@/lib/roadmaps/topicPages'
import { ROADMAPS } from '@/lib/roadmaps/data'

export const SHEET_IDS = Object.keys(SHEETS)

const pick = <T>(refs: string, from: (topic: NonNullable<ReturnType<typeof getSkill>>) => T[]): T[] =>
  refs.split(' ').map((ref) => {
    const [id, index] = ref.split(':')
    const item = from(getSkill(id)!)[Number(index)]
    if (item === undefined) throw new Error(`Nothing at ${ref}`)
    return item
  })

/** One night-before sheet with its facts and questions filled in. */
export function getSheet(slug: string) {
  if (!Object.hasOwn(SHEETS, slug)) return null
  const sheet = SHEETS[slug]
  const interview = Object.keys(INTERVIEW_PAGES).find((key) => INTERVIEW_PAGES[key].roadmap === slug)
  return {
    ...sheet,
    title: ROADMAPS[slug].title,
    facts: pick(sheet.facts, (topic) => topic.keyPoints),
    questions: pick(sheet.questions, (topic) => topic.questions),
    interviewHref: interview ? `/interview-questions/${interview}` : null,
  }
}
