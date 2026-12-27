import { getSkill } from '@/data/skills/registry'
import { ROADMAPS } from '@/lib/roadmaps/data'

/** When the points in the notes were last checked. Printed on every PDF, so students can tell an old copy. */
const CHECKED = '26 December 2026'
const CHECKED_LATER: Record<string, string> = { 'electrical-maintenance-engineer': '27 December 2026' }

/** Every current roadmap has notes: the points worth remembering from each of its topics. */
export const NOTES_IDS = Object.keys(ROADMAPS).filter((id) => !ROADMAPS[id].replacedBy)

export function getNotes(slug: string) {
  if (!NOTES_IDS.includes(slug)) return null
  const { title, stages } = ROADMAPS[slug]
  return {
    title,
    date: CHECKED_LATER[slug] ?? CHECKED,
    parts: stages.map((stage) => ({
      title: stage.title,
      topics: [...stage.topics, ...(stage.pickOne ?? [])].map((id) => {
        const { title: name, keyPoints } = getSkill(id)!
        return { id, title: name, points: keyPoints }
      }),
    })),
  }
}

export type Notes = NonNullable<ReturnType<typeof getNotes>>
